/** ghlService.js - GHL (GoHighLevel) integration. Mock implementation with real API structure. */
import { storage } from "./storage";
import { logService } from "./logService";
import { AppError } from "./errors";
import { STORAGE_KEYS as K, AUDIT_ACTIONS as A, GHL_SYNC_STATUS } from "@/config/constants";
import { uid, nowIso } from "@/utils/id";

const config = () => storage.get(K.ghlConfig, null);
const syncLog = () => storage.get(K.ghlSyncLog, []);

export const ghlService = {
  // ---- Config ----
  async getConfig() {
    return config();
  },

  async saveConfig(admin, { apiKey, locationId, webhookSecret, enabled }) {
    if (!apiKey || !locationId) throw new AppError("VALIDATION", "API Key and Location ID are required.");
    storage.set(K.ghlConfig, { apiKey, locationId, webhookSecret: webhookSecret || "", enabled: !!enabled, updatedAt: nowIso() });
    logService.audit(admin.id, A.GHL_CONNECTED, "system", { locationId });
    return { success: true };
  },

  async disconnect(admin) {
    storage.set(K.ghlConfig, null);
    logService.audit(admin.id, A.GHL_DISCONNECTED, "system", {});
    return { success: true };
  },

  // ---- Sync simulation ----
  async syncClient(client) {
    const cfg = config();
    if (!cfg?.enabled) throw new AppError("GHL_NOT_CONFIGURED", "GHL integration is not configured. Enable it in Settings.");
    const entry = { id: uid("ghl"), clientId: client.id, status: GHL_SYNC_STATUS.PENDING, direction: "outbound", attempts: 0, lastError: "", createdAt: nowIso() };
    storage.set(K.ghlSyncLog, [entry, ...syncLog()]);

    // Simulate API call (mock)
    try {
      // In production, this would call GHL API:
      // POST /contacts with { firstName, lastName, phone, email, tags, customFields, ownerId }
      await new Promise((resolve) => setTimeout(resolve, 200));
      // Simulate success
      storage.set(K.ghlSyncLog, syncLog().map((e) => e.id === entry.id ? { ...e, status: GHL_SYNC_STATUS.SYNCED, attempts: e.attempts + 1, syncedAt: nowIso() } : e));
      // Update client
      storage.set(K.clients, storage.get(K.clients, []).map((c) => c.id === client.id ? { ...c, ghlSyncStatus: GHL_SYNC_STATUS.SYNCED, ghlSyncedAt: nowIso() } : c));
      logService.audit("system", A.GHL_SYNCED, "client", { clientId: client.id });
      return { success: true, synced: true };
    } catch (e) {
      storage.set(K.ghlSyncLog, syncLog().map((e) => e.id === entry.id ? { ...e, status: GHL_SYNC_STATUS.FAILED, attempts: e.attempts + 1, lastError: e.message } : e));
      storage.set(K.clients, storage.get(K.clients, []).map((c) => c.id === client.id ? { ...c, ghlSyncStatus: GHL_SYNC_STATUS.FAILED } : c));
      logService.audit("system", A.GHL_SYNC_FAILED, "client", { clientId: client.id, error: e.message });
      return { success: false, error: e.message };
    }
  },

  // ---- Sync status for a client ----
  async syncStatus(clientId) {
    return syncLog().filter((e) => e.clientId === clientId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null;
  },

  // ---- Get all sync log ----
  async allSyncLog() {
    return syncLog().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  // ---- Create/update contact in GHL (full payload) ----
  buildGHLContactPayload(client, users) {
    const owner = users.find((u) => u.id === client.registeredBy);
    return {
      firstName: client.name.split(" ")[0] || "",
      lastName: client.name.split(" ").slice(1).join(" ") || "",
      mobile: client.phoneNormalized,
      email: client.email || "",
      tags: [client.source === "Direct" ? "Direct" : "Broker", client.pipelineStage || "lead"],
      customFields: {
        "Client ID": client.id,
        "Record No": `#${String(client.seq).padStart(3, "0")}`,
        "Property": client.property || "",
        "Pipeline Stage": client.pipelineStage || "lead",
        "Status": client.status || "active",
        "Broker": owner?.name || "",
        "Notes": client.notes || "",
      },
      ownerId: owner?.ghlOwnerId || null,
      locationId: config()?.locationId || "",
    };
  },

  // ---- Embed mode check ----
  isEmbedMode() {
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    return params.get(K.GHL_EMBED_PARAM) === "true";
  },

  getLocationId() {
    return config()?.locationId || null;
  },
};
