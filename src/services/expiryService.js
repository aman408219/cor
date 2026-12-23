/** expiryService.js - Ownership expiry engine. Auto-expires, warnings, renewal requests. */
import { storage } from "./storage";
import { logService } from "./logService";
import { AppError } from "./errors";
import { STORAGE_KEYS as K, AUDIT_ACTIONS as A, EXPIRY_STATUS, OWNERSHIP_EXPIRY_DAYS, OWNERSHIP_EXPIRY_WARNING_DAYS } from "@/config/constants";
import { notificationService } from "./notificationService";
import { uid, nowIso } from "@/utils/id";

const K_USERS = K.users;
const clients = () => storage.get(K.clients, []);
const users = () => storage.get(K_USERS, []);
const EXPT = OWNERSHIP_EXPIRY_DAYS;
const WARN_DAYS = OWNERSHIP_EXPIRY_WARNING_DAYS;

function expiryDate(createdAt) {
  const d = new Date(createdAt);
  d.setDate(d.getDate() + EXPT);
  return d.toISOString();
}

function daysUntilExpiry(client) {
  if (!client.expiresAt || client.status === "dead_lead") return Infinity;
  return Math.ceil((new Date(client.expiresAt) - Date.now()) / 86_400_000);
}

function computeExpiryStatus(client) {
  if (client.status === "dead_lead") return null;
  const days = daysUntilExpiry(client);
  if (days <= 0) return EXPIRY_STATUS.EXPIRED;
  if (days <= WARN_DAYS) return EXPIRY_STATUS.EXPIRING_SOON;
  if (client.renewalRequested) return EXPIRY_STATUS.RENEWAL_REQUESTED;
  return EXPIRY_STATUS.ACTIVE;
}

export const expiryService = {
  /** Check and enforce expiries. Call on hydrate. */
  enforce() {
    const now = nowIso();
    let changed = false;
    const updated = clients().map((c) => {
      if (c.status === "dead_lead" || c.expiresAt === null) return c;
      if (new Date(c.expiresAt) > Date.now()) return c;
      if (c.status === "expired") return c;
      logService.audit("system", A.OWNERSHIP_EXPIRED, "client", { clientId: c.id, expiredAt: now });
      notificationService.create({ userId: c.registeredBy, type: "system", title: "Ownership expired", message: `Ownership for ${c.name} (#${c.seq}) has expired.`, link: "/dashboard/my-registrations" });
      return { ...c, status: "expired", history: [...c.history, { type: "expired", by: "system", at: now }] };
    });
    if (updated.some((u, i) => u !== clients()[i])) {
      storage.set(K.clients, updated);
      changed = true;
    }
    // Send warnings for expiring soon
    const allClients = clients();
    allClients.forEach((c) => {
      if (c.status === "dead_lead" || !c.expiresAt || c.status === "expired") return;
      const days = daysUntilExpiry(c);
      if (days <= WARN_DAYS && days > 0 && !c.expiryWarningSent) {
        storage.set(K.clients, allClients.map((x) => x.id === c.id ? { ...x, expiryWarningSent: true } : x));
        logService.audit("system", A.EXPIRY_WARNING_SENT, "client", { clientId: c.id, daysLeft: days });
        notificationService.create({ userId: c.registeredBy, type: "follow_up_due", title: "Ownership expiring soon", message: `${c.name} (#${c.seq}) expires in ${days} day${days > 1 ? "s" : ""}.`, link: "/dashboard/my-registrations" });
      }
    });
  },

  /** Initialize expiry date for a client (called on registration). */
  setExpiry(client) {
    return { ...client, expiresAt: expiryDate(client.createdAt) };
  },

  /** Get expiry info for a client. */
  getInfo(clientId) {
    const c = clients().find((x) => x.id === clientId);
    if (!c || !c.expiresAt) return null;
    return { expiresAt: c.expiresAt, daysLeft: daysUntilExpiry(c), status: computeExpiryStatus(c) };
  },

  /** List clients with expiry status for a user. */
  listForUser(userId) {
    return clients().filter((c) => c.registeredBy === userId && c.expiresAt && c.status !== "dead_lead")
      .map((c) => ({ ...c, _expiryDaysLeft: daysUntilExpiry(c), _expiryStatus: computeExpiryStatus(c) }))
      .sort((a, b) => a._expiryDaysLeft - b._expiryDaysLeft);
  },

  /** Renewal request from broker. */
  requestRenewal(user, clientId, reason) {
    const c = clients().find((x) => x.id === clientId);
    if (!c) throw new AppError("NOT_FOUND", "Client not found.");
    if (c.registeredBy !== user.id) throw new AppError("FORBIDDEN", "Only the owner can request renewal.");
    if (daysUntilExpiry(c) > 7) throw new AppError("VALIDATION", "Can only request renewal within 7 days of expiry.");
    const now = nowIso();
    storage.set(K.clients, clients().map((x) => x.id === clientId ? { ...x, renewalRequested: true, renewalReason: reason?.trim(), renewalRequestedAt: now } : x));
    logService.audit(user.id, A.RENEWAL_REQUESTED, "client", { clientId, reason: reason?.trim() });
    // Notify admins
    users().filter((u) => u.role === "admin" && u.status === "active").forEach((a) => {
      notificationService.create({ userId: a.id, type: "system", title: "Renewal request", message: `${c.name} (#${c.seq}) renewal requested by ${user.name}.`, link: "/admin/settings" });
    });
    return { success: true };
  },

  /** Admin approves renewal. */
  approveRenewal(admin, clientId) {
    const c = clients().find((x) => x.id === clientId);
    if (!c) throw new AppError("NOT_FOUND", "Client not found.");
    if (!c.renewalRequested) throw new AppError("VALIDATION", "No pending renewal request.");
    const newExpiry = expiryDate(c.createdAt);
    storage.set(K.clients, clients().map((x) => x.id === clientId
      ? { ...x, expiresAt: newExpiry, expiryWarningSent: false, renewalRequested: false, renewalReason: "", renewalRequestedAt: null, history: [...x.history, { type: "renewal", by: admin.id, at: nowIso() }] } : x));
    logService.audit(admin.id, A.RENEWAL_APPROVED, "client", { clientId, newExpiry });
    notificationService.create({ userId: c.registeredBy, type: "system", title: "Renewal approved", message: `Ownership for ${c.name} (#${c.seq}) has been renewed.`, link: "/dashboard/my-registrations" });
    return { success: true };
  },

  /** Admin rejects renewal. */
  rejectRenewal(admin, clientId, reason) {
    const c = clients().find((x) => x.id === clientId);
    if (!c) throw new AppError("NOT_FOUND", "Client not found.");
    storage.set(K.clients, clients().map((x) => x.id === clientId
      ? { ...x, renewalRequested: false, renewalReason: "", renewalRequestedAt: null } : x));
    logService.audit(admin.id, A.RENEWAL_REJECTED, "client", { clientId, reason });
    notificationService.create({ userId: c.registeredBy, type: "system", title: "Renewal rejected", message: `Renewal request for ${c.name} (#${c.seq}) was rejected.`, link: "/dashboard/my-registrations" });
    return { success: true };
  },
};
