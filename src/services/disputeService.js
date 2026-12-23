/** disputeService.js - Ownership disputes. Admin creates + broker raises. Status flow + comments + evidence. */
import { storage } from "./storage";
import { logService } from "./logService";
import { clientService } from "./clientService";
import { uid, nowIso } from "@/utils/id";
import { AppError, requireAdmin, requireReason } from "./errors";
import { STORAGE_KEYS as K, AUDIT_ACTIONS as A, ROLES, DISPUTE_STATUS, DISPUTE_STATUS_LABEL } from "@/config/constants";
import { notificationService } from "./notificationService";

const all = () => storage.get(K.disputes, []);
const users = () => storage.get(K.users, []);
const clients = () => storage.get(K.clients, []);

export const disputeService = {
  async list(user) {
    return user?.role === ROLES.ADMIN ? all() : all().filter((d) => d.claimedBy === user?.id || (user && clients().find((c) => c.id === d.clientId)?.registeredBy === user.id));
  },

  async listByClaimant(claimantId) {
    return all().filter((d) => d.claimedBy === claimantId);
  },

  async create(admin, { clientId, claimedBy, note = "", evidence = [] }) {
    requireAdmin(admin);
    if (!clientId || !claimedBy) throw new AppError("VALIDATION", "Choose the client and the claimant.");
    const dispute = { id: uid("d"), clientId, claimedBy, note, evidence: evidence || [], status: DISPUTE_STATUS.OPEN, priority: "normal", resolvedBy: null, reason: "", outcome: null, createdAt: nowIso(), resolvedAt: null, comments: [] };
    storage.set(K.disputes, [dispute, ...all()]);
    logService.audit(admin.id, A.DISPUTE_CREATED, "dispute", { disputeId: dispute.id, clientId, claimedBy });
    // Notify current owner
    const client = clients().find((c) => c.id === clientId);
    if (client) notificationService.create({ userId: client.registeredBy, type: "system", title: "Dispute raised", message: `A dispute has been raised for ${client.name}.`, link: "/admin/disputes" });
    return dispute;
  },

  async raise(user, { clientId, note = "", evidence = [] }) {
    const client = clients().find((c) => c.id === clientId);
    if (!client) throw new AppError("NOT_FOUND", "Client not found.");
    if (client.registeredBy === user.id) throw new AppError("VALIDATION", "You can't raise a dispute for your own client.");
    const dispute = { id: uid("d"), clientId, claimedBy: user.id, note, evidence: evidence || [], status: DISPUTE_STATUS.OPEN, priority: "normal", resolvedBy: null, reason: "", outcome: null, createdAt: nowIso(), resolvedAt: null, comments: [] };
    storage.set(K.disputes, [dispute, ...all()]);
    logService.audit(user.id, A.DISPUTE_CREATED, "dispute", { disputeId: dispute.id, clientId });
    // Notify owner
    notificationService.create({ userId: client.registeredBy, type: "system", title: "Dispute raised", message: `${user.name} raised a dispute for ${client.name}.`, link: "/admin/disputes" });
    // Notify admins
    users().filter((u) => u.role === ROLES.ADMIN && u.status === "active").forEach((a) => {
      notificationService.create({ userId: a.id, type: "system", title: "New dispute", message: `${user.name} raised a dispute for ${client.name}.`, link: "/admin/disputes" });
    });
    return dispute;
  },

  async addComment(user, disputeId, comment) {
    const dispute = all().find((d) => d.id === disputeId);
    if (!dispute) throw new AppError("NOT_FOUND", "Dispute not found.");
    const entry = { id: uid("cm"), by: user.id, text: comment.trim(), at: nowIso() };
    storage.set(K.disputes, all().map((d) => d.id === disputeId ? { ...d, comments: [...(d.comments || []), entry] } : d));
    return entry;
  },

  async updateStatus(admin, disputeId, status) {
    requireAdmin(admin);
    const dispute = all().find((d) => d.id === disputeId);
    if (!dispute) throw new AppError("NOT_FOUND", "Dispute not found.");
    if (!Object.values(DISPUTE_STATUS).includes(status)) throw new AppError("VALIDATION", "Invalid status.");
    if (dispute.status === status) throw new AppError("VALIDATION", "Same status.");
    storage.set(K.disputes, all().map((d) => d.id === disputeId ? { ...d, status, history: [...(d.history || []), { from: dispute.status, to: status, by: admin.id, at: nowIso() }] } : d));
    // Notify claimant
    const claimant = users().find((u) => u.id === dispute.claimedBy);
    if (claimant) notificationService.create({ userId: claimant.id, type: "system", title: "Dispute updated", message: `Dispute status changed to ${DISPUTE_STATUS_LABEL[status] || status}.`, link: "/admin/disputes" });
    return { success: true };
  },

  async resolve(admin, disputeId, { outcome, reason }) {
    requireAdmin(admin);
    requireReason(reason);
    const dispute = all().find((d) => d.id === disputeId);
    if (!dispute || dispute.status === DISPUTE_STATUS.RESOLVED) throw new AppError("NOT_FOUND", "Open dispute not found.");
    if (outcome === "transfer") await clientService.transferOwnership(admin, dispute.clientId, dispute.claimedBy, reason);
    storage.set(K.disputes, all().map((d) => d.id === disputeId
      ? { ...d, status: DISPUTE_STATUS.RESOLVED, resolvedBy: admin.id, reason: reason.trim(), outcome, resolvedAt: nowIso() } : d));
    // Ownership is now settled, so the duplicate attempts that led to this dispute are
    // cleared — otherwise "Create dispute" buttons keep re-appearing for the same client.
    logService.clearAttemptsForClient(dispute.clientId);
    logService.audit(admin.id, A.DISPUTE_RESOLVED, "dispute", { disputeId, outcome, reason: reason.trim() });
    notificationService.notifyEvent("dispute_resolved", { clientId: dispute.clientId, claimedBy: dispute.claimedBy });
  },

  /** Sweep: for every dispute that is already settled (resolved / rejected), drop the
   *  duplicate-attempt logs that led to it, in one storage write. Runs on app load so
   *  records that pre-dated the "clear on resolve" behaviour also disappear. */
  sweepSettledAttempts() {
    const settled = new Set(
      all().filter((d) => d.status === DISPUTE_STATUS.RESOLVED || d.status === DISPUTE_STATUS.REJECTED).map((d) => d.clientId),
    );
    if (settled.size === 0) return;
    logService.clearAttemptsForClients([...settled]);
  },
};
