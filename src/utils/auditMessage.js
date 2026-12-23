/** formatAuditMessage.js - Human-readable audit log messages. */
import { CLIENT_STATUS_LABEL, PIPELINE_STAGE_LABEL } from "@/config/constants";

export function formatAuditMessage(action, details = {}) {
  switch (action) {
    case "LOGIN":
      return `Logged in as ${details.loginId || "user"}`;
    case "LOGOUT":
      return "Logged out";
    case "CLIENT_SEARCHED":
      return `Searched for phone ${details.phone || "unknown"} — ${details.found ? "Found" : "Not found"}`;
    case "DUPLICATE_ATTEMPT":
      return `Duplicate attempt: phone ${details.phone || "?"} already belongs to client ${details.existingClientId || "?"}`;
    case "CLIENT_REGISTERED":
      return `Registered new client (phone: ${details.phone || "?"})`;
    case "CLIENT_EDITED":
      return details.reason ? `Updated client: ${details.reason}` : "Updated client details";
    case "OWNERSHIP_TRANSFERRED":
      return `Transferred ownership — ${details.from || "?"} → ${details.to || "?"}${details.reason ? `: ${details.reason}` : ""}`;
    case "PIPELINE_STAGE_CHANGED":
      const afterLabel = PIPELINE_STAGE_LABEL[details.after] || details.after || "?";
      return `Moved to stage: ${afterLabel}${details.reason ? ` — ${details.reason}` : ""}`;
    case "TAG_ADDED":
      return `Added tag "${details.tag}"`;
    case "TAG_REMOVED":
      return `Removed tag "${details.tag}"`;
    case "FOLLOW_UP_SET":
      return `Follow-up scheduled: ${details.date || "?"}`;
    case "INTERACTION_ADDED":
      return `Added interaction: ${details.type || "unknown type"}`;
    case "DISPUTE_CREATED":
      return "Created a dispute for client";
    case "DISPUTE_RESOLVED":
      const outcome = details.outcome || "resolved";
      return `Dispute resolved — ${outcome}${details.reason ? `: ${details.reason}` : ""}`;
    case "BROKER_ADDED":
      return `New broker added: ${details.loginId || "?"}`;
    case "BROKER_ENABLED":
      return "Broker account enabled";
    case "BROKER_DISABLED":
      return "Broker account disabled";
    case "BROKER_PASSWORD_RESET":
      return "Password reset";
    case "BROKER_KYC_VERIFIED":
      return "KYC verified";
    case "BROKER_KYC_REJECTED":
      return "KYC rejected";
    case "BROKER_KYC_SUBMITTED":
      return "KYC documents submitted";
    case "GHL_CONNECTED":
      return `Connected GoHighLevel (location: ${details.locationId || "?"})`;
    case "GHL_DISCONNECTED":
      return "Disconnected GoHighLevel";
    case "GHL_SYNCED":
      return "Client synced to GHL";
    case "GHL_SYNC_FAILED":
      return `GHL sync failed: ${details.error || "unknown error"}`;
    case "RENEWAL_REQUESTED":
      return "Requested ownership renewal";
    case "RENEWAL_APPROVED":
      return `Renewal approved${details.newExpiry ? ` (expires ${new Date(details.newExpiry).toLocaleDateString("en-IN")})` : ""}`;
    case "RENEWAL_REJECTED":
      return `Renewal rejected${details.reason ? `: ${details.reason}` : ""}`;
    case "OWNERSHIP_EXPIRED":
      return "Client ownership expired";
    case "DEMO_RESET":
      return "Demo data reset";
    default:
      // Fallback: action ke andar ke underscore ko space mein badal ke dikhado
      const readable = action.replace(/_/g, " ").toLowerCase();
      if (details && Object.keys(details).length > 0 && typeof details !== "string") {
        return `${readable} — ${Object.entries(details).map(([k, v]) => `${k}: ${v}`).join(", ")}`;
      }
      return readable;
  }
}
