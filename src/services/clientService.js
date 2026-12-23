/** clientService.js - All client business rules. Reads FRESH data from storage on every call. */
import { storage } from "./storage";
import { logService } from "./logService";
import { AppError, requireAdmin, requireReason } from "./errors";
import { STORAGE_KEYS as K, AUDIT_ACTIONS as A, ROLES, SOURCES, USER_STATUS, CLIENT_STATUS, PIPELINE_STAGES, INTERACTION_TYPES, CLIENT_STATUS_LABEL } from "@/config/constants";
import { ENV } from "@/config/env";
import { normalizePhone } from "@/utils/phone";
import { nowIso } from "@/utils/id";
import { notificationService } from "./notificationService";
import { expiryService } from "./expiryService";

const clients = () => storage.get(K.clients, []);
const users = () => storage.get(K.users, []);
const MINUTE = 60_000;

function ownerInfo(client, viewer) {
  const owner = users().find((u) => u.id === client.registeredBy);
  return {
    ownerName: owner?.name ?? "Unknown",
    ownerType: client.source === SOURCES.DIRECT ? "Company Direct" : "Broker",
    registeredOn: client.createdAt,
    isMine: client.registeredBy === viewer.id,
    // Extra context so a blocked registrant can raise a dispute against this client.
    clientId: client.id,
    clientName: client.name,
    phone: client.phoneNormalized,
  };
}

export const clientService = {
  async list(user) {
    if (!user) return [];
    return user.role === ROLES.ADMIN
      ? clients()
      : clients().filter((c) => c.registeredBy === user.id);
  },

  // ---- Check (phone search) ----
  async check(user, rawPhone) {
    const phone = normalizePhone(rawPhone);
    if (!phone) throw new AppError("INVALID_PHONE", "Enter a valid 10-digit phone number.");

    if (user.role !== ROLES.ADMIN) {
      const recent = logService.recentSearches(user.id, MINUTE);
      if (recent.length >= ENV.searchLimitPerMin) {
        const oldest = new Date(recent[recent.length - 1].createdAt).getTime();
        const retryAfterSec = Math.max(1, Math.ceil((oldest + MINUTE - Date.now()) / 1000));
        logService.audit(user.id, A.SEARCH_RATE_LIMITED, "client", { phone });
        throw new AppError("RATE_LIMITED", `Too many searches. Please wait ${retryAfterSec} seconds.`, { retryAfterSec });
      }
    }

    const client = clients().find((c) => c.phoneNormalized === phone && c.status !== CLIENT_STATUS.DEAD_LEAD);
    logService.search(phone, user.id, !!client);
    logService.audit(user.id, A.CLIENT_SEARCHED, "client", { phone, found: !!client });
    if (!client) return { found: false, phone };
    const info = ownerInfo(client, user);
    return { found: true, phone, ...info, clientId: client.id };
  },

  // ---- Register ----
  async register(user, form) {
    if (user.role === ROLES.ADMIN) throw new AppError("FORBIDDEN", "Admins manage records; agents and brokers register clients.");
    const fields = {};
    const phoneRaw = form.phone || "";
    const phoneCc = (form.phoneCc || "").trim() || ENV.defaultCountryCode;
    const phone = normalizePhone(phoneRaw, phoneCc);
    if (!form.name?.trim()) fields.name = "Client name is required.";
    if (!phone) fields.phone = "Enter a valid 10-digit phone number.";
    if (!form.city?.trim()) fields.city = "City is required.";
    if (!form.visitDate) fields.visitDate = "Visit date is required.";
    if (!form.visitTime) fields.visitTime = "Visit time is required.";
    if (Object.keys(fields).length) throw new AppError("VALIDATION", "Please fix the highlighted fields.", { fields });

    // Check for possible fuzzy duplicates (same name, different phone)
    const existingPhone = clients().find((c) => c.phoneNormalized === phone && c.status !== CLIENT_STATUS.DEAD_LEAD);
    if (existingPhone) {
      logService.attempt(phone, user.id, existingPhone.id);
      logService.audit(user.id, A.DUPLICATE_ATTEMPT, "client", { phone, existingClientId: existingPhone.id });
      throw new AppError("DUPLICATE", "This client is already registered.", { owner: ownerInfo(existingPhone, user) });
    }

    const meta = storage.get(K.meta, { seeded: true, nextSeq: 1 });
    const client = {
      id: `c_${meta.nextSeq}`,
      seq: meta.nextSeq,
      name: form.name.trim(),
      phoneNormalized: phone,
      phoneCc: phoneCc,
      email: form.email?.trim() || "",
      alternatePhone: form.alternatePhone ? normalizePhone(form.alternatePhone, form.alternatePhoneCc || ENV.defaultCountryCode) : "",
      alternatePhoneCc: (form.alternatePhoneCc || "").trim() || ENV.defaultCountryCode,
      city: form.city?.trim() || "",
      budgetRange: form.budgetRange?.trim() || "",
      propertyType: form.propertyType?.trim() || "",
      leadSource: form.leadSource?.trim() || "",
      registeredBy: user.id,
      source: user.role === ROLES.AGENT ? SOURCES.DIRECT : SOURCES.BROKER,
      projectId: form.projectId || null,
      visitDateTime: new Date(`${form.visitDate}T${form.visitTime}`).toISOString(),
      property: form.property?.trim() || "",
      notes: form.notes?.trim() || "",
      createdAt: nowIso(),
      expiresAt: null,
      status: CLIENT_STATUS.ACTIVE,
      pipelineStage: form.pipelineStage || PIPELINE_STAGES.LEAD,
      tags: form.tags ? String(form.tags).split(",").map((t) => t.trim()).filter(Boolean) : [],
      nextFollowUp: form.nextFollowUp ? new Date(form.nextFollowUp).toISOString() : null,
      interactions: [],
      history: [],
      coApplicants: [],
      documents: [],
      ghlContactId: null,
      ghlOpportunityId: null,
      ghlSyncStatus: "not_synced",
      ghlSyncedAt: null,
      renewalRequested: false,
      renewalReason: "",
      renewalRequestedAt: null,
      expiryWarningSent: false,
      bookingValue: 0,
    };
    const withExpiry = expiryService.setExpiry(client);
    storage.set(K.clients, [withExpiry, ...clients()]);
    storage.set(K.meta, { ...meta, nextSeq: meta.nextSeq + 1 });
    logService.audit(user.id, A.CLIENT_REGISTERED, "client", { clientId: client.id, phone });
    return withExpiry;
  },

  // ---- Admin Edit ----
  async update(admin, id, changes, reason) {
    requireAdmin(admin);
    requireReason(reason);
    const current = clients().find((c) => c.id === id);
    if (!current) throw new AppError("NOT_FOUND", "Client not found.");
    const allowed = ["name", "property", "notes", "visitDateTime", "status", "pipelineStage", "tags", "nextFollowUp", "email", "alternatePhone", "city", "budgetRange", "propertyType", "leadSource", "bookingValue", "projectId"];
    const before = {}, after = {};
    allowed.forEach((f) => { if (f in changes && changes[f] !== current[f]) { before[f] = current[f]; after[f] = changes[f]; } });
    if (!Object.keys(after).length) throw new AppError("VALIDATION", "Nothing was changed.");
    const entry = { type: "edit", by: admin.id, reason: reason.trim(), at: nowIso(), before, after };
    storage.set(K.clients, clients().map((c) => (c.id === id ? { ...c, ...after, history: [...c.history, entry] } : c)));
    logService.audit(admin.id, A.CLIENT_EDITED, "client", { clientId: id, reason: entry.reason, before, after });
  },

  // ---- Admin Transfer Ownership ----
  async transferOwnership(admin, id, newOwnerId, reason) {
    requireAdmin(admin);
    requireReason(reason);
    const current = clients().find((c) => c.id === id);
    const newOwner = users().find((u) => u.id === newOwnerId && u.status === USER_STATUS.ACTIVE && u.role !== ROLES.ADMIN);
    if (!current) throw new AppError("NOT_FOUND", "Client not found.");
    if (!newOwner) throw new AppError("VALIDATION", "Choose an active agent or broker.");
    if (current.registeredBy === newOwnerId) throw new AppError("VALIDATION", "That user already owns this client.");
    const entry = { type: "transfer", fromUser: current.registeredBy, toUser: newOwnerId, by: admin.id, reason: reason.trim(), at: nowIso() };
    storage.set(K.clients, clients().map((c) => c.id === id
      ? { ...c, registeredBy: newOwnerId, source: newOwner.role === ROLES.AGENT ? SOURCES.DIRECT : SOURCES.BROKER, history: [...c.history, entry] }
      : c));
    logService.audit(admin.id, A.OWNERSHIP_TRANSFERRED, "client", { clientId: id, from: entry.fromUser, to: newOwnerId, reason: entry.reason });
    notificationService.notifyEvent("ownership_transferred", { clientId: id, fromUser: entry.fromUser, toUser: newOwnerId });
  },

  // ---- Status Management ----
  async setStatus(admin, id, status, reason) {
    requireAdmin(admin);
    requireReason(reason);
    const current = clients().find((c) => c.id === id);
    if (!current) throw new AppError("NOT_FOUND", "Client not found.");
    if (!Object.values(CLIENT_STATUS).includes(status)) throw new AppError("VALIDATION", "Invalid status.");
    if (current.status === status) throw new AppError("VALIDATION", "Client already has this status.");
    const entry = { type: "status_change", by: admin.id, reason: reason.trim(), at: nowIso(), before: current.status, after: status };
    const action = status === CLIENT_STATUS.DEAD_LEAD ? A.CLIENT_DEACTIVATED : status === CLIENT_STATUS.ACTIVE && current.status !== CLIENT_STATUS.ACTIVE ? A.CLIENT_REACTIVATED : A.CLIENT_STATUS_CHANGED;
    storage.set(K.clients, clients().map((c) => c.id === id ? { ...c, status, history: [...c.history, entry] } : c));
    logService.audit(admin.id, action, "client", { clientId: id, reason, before: current.status, after: status });
  },

  // ---- Pipeline Stage ----
  async setPipelineStage(admin, id, stage, reason) {
    requireAdmin(admin);
    requireReason(reason);
    const current = clients().find((c) => c.id === id);
    if (!current) throw new AppError("NOT_FOUND", "Client not found.");
    if (!Object.values(PIPELINE_STAGES).includes(stage)) throw new AppError("VALIDATION", "Invalid stage.");
    if (current.pipelineStage === stage) throw new AppError("VALIDATION", "Client already in this stage.");
    const entry = { type: "pipeline_stage", by: admin.id, reason: reason.trim(), at: nowIso(), before: current.pipelineStage, after: stage };
    storage.set(K.clients, clients().map((c) => c.id === id ? { ...c, pipelineStage: stage, history: [...c.history, entry] } : c));
    logService.audit(admin.id, A.PIPELINE_STAGE_CHANGED, "client", { clientId: id, reason, before: current.pipelineStage, after: stage });
  },

  // ---- Tags ----
  async addTag(user, id, tag) {
    const current = clients().find((c) => c.id === id);
    if (!current) throw new AppError("NOT_FOUND", "Client not found.");
    if (current.tags.includes(tag)) throw new AppError("VALIDATION", "Tag already exists.");
    storage.set(K.clients, clients().map((c) => c.id === id ? { ...c, tags: [...c.tags, tag] } : c));
    logService.audit(user.id, A.TAG_ADDED, "client", { clientId: id, tag });
  },

  async removeTag(user, id, tag) {
    const current = clients().find((c) => c.id === id);
    if (!current) throw new AppError("NOT_FOUND", "Client not found.");
    if (!current.tags.includes(tag)) throw new AppError("VALIDATION", "Tag not found.");
    storage.set(K.clients, clients().map((c) => c.id === id ? { ...c, tags: c.tags.filter((t) => t !== tag) } : c));
    logService.audit(user.id, A.TAG_REMOVED, "client", { clientId: id, tag });
  },

  // ---- Follow-up ----
  async setFollowUp(user, id, date, reason) {
    const current = clients().find((c) => c.id === id);
    if (!current) throw new AppError("NOT_FOUND", "Client not found.");
    const nextFollowUp = new Date(date).toISOString();
    const entry = { type: "follow_up", by: user.id, reason: reason?.trim() || "Follow-up scheduled", at: nowIso(), date: nextFollowUp };
    storage.set(K.clients, clients().map((c) => c.id === id ? { ...c, nextFollowUp, history: [...c.history, entry] } : c));
    logService.audit(user.id, A.FOLLOW_UP_SET, "client", { clientId: id, date: nextFollowUp });
  },

  // ---- Interactions ----
  async addInteraction(user, id, type, text) {
    const current = clients().find((c) => c.id === id);
    if (!current) throw new AppError("NOT_FOUND", "Client not found.");
    if (!text?.trim()) throw new AppError("VALIDATION", "Interaction note is required.");
    const interaction = { id: `int_${Date.now()}`, type, text: text.trim(), by: user.id, at: nowIso() };
    storage.set(K.clients, clients().map((c) => c.id === id ? { ...c, interactions: [...c.interactions, interaction] } : c));
    logService.audit(user.id, A.INTERACTION_ADDED, "client", { clientId: id, type });
    return interaction;
  },

  // ---- Possible Duplicates (fuzzy) ----
  async findPossibleDuplicates(name, excludeId = null) {
    const q = name.toLowerCase().trim();
    if (q.length < 3) return [];
    return clients().filter((c) => {
      if (excludeId && c.id === excludeId) return false;
      if (c.status === CLIENT_STATUS.DEAD_LEAD) return false;
      return c.name.toLowerCase().includes(q) || q.includes(c.name.toLowerCase().split(" ")[0]);
    });
  },

  async remove(user, id) {
    const existing = clients().find((c) => c.id === id);
    if (!existing) throw new AppError("NOT_FOUND", "Client not found.");
    storage.set(K.clients, clients().filter((c) => c.id !== id));
    logService.audit(user.id, A.CLIENT_DELETED, "client", { clientId: id, action: "deleted", name: existing.name });
    return { success: true };
  },

  // ---- Full Backup Export ----
  async exportAll() {
    return {
      clients: clients(),
      users: users().map((u) => ({ ...u, password: "***" })),
      attempts: storage.get(K.attempts, []),
      searches: storage.get(K.searches, []),
      audit: storage.get(K.audit, []),
      disputes: storage.get(K.disputes, []),
      notifications: storage.get(K.notifications, []),
      savedSearches: storage.get(K.savedSearches, []),
      meta: storage.get(K.meta, {}),
      exportedAt: nowIso(),
    };
  },
};
