/** constants.js - App-wide constant values. */
export const ROLES = { ADMIN: "admin", AGENT: "agent", BROKER: "broker" };
export const SOURCES = { BROKER: "Broker", DIRECT: "Direct" };
export const USER_STATUS = { ACTIVE: "active", DISABLED: "disabled" };
export const USER_ROLES = { ADMIN: "admin", AGENT: "agent", BROKER: "broker", MANAGER: "manager" };
export const DISPUTE_STATUS = { OPEN: "open", UNDER_REVIEW: "under_review", AWAITING_INFO: "awaiting_info", RESOLVED: "resolved", REJECTED: "rejected" };
export const DISPUTE_STATUS_LABEL = { open: "Open", under_review: "Under Review", awaiting_info: "Awaiting Info", resolved: "Resolved", rejected: "Rejected" };

// Ownership expiry
export const OWNERSHIP_EXPIRY_DAYS = 90;
export const OWNERSHIP_EXPIRY_WARNING_DAYS = 5;
export const EXPIRY_STATUS = { ACTIVE: "active", EXPIRING_SOON: "expiring_soon", EXPIRED: "expired", RENEWAL_REQUESTED: "renewal_requested" };

// Client lifecycle stages
export const CLIENT_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  COLD_LEAD: "cold_lead",
  CONVERTED: "converted",
  DEAD_LEAD: "dead_lead",
};
export const CLIENT_STATUS_LABEL = {
  active: "Active",
  inactive: "Inactive",
  cold_lead: "Cold Lead",
  converted: "Converted",
  dead_lead: "Dead Lead",
};
export const CLIENT_STATUS_TONE = {
  active: "green",
  inactive: "orange",
  cold_lead: "orange",
  converted: "blue",
  dead_lead: "red",
};

// Pipeline / deal stages
export const PIPELINE_STAGES = {
  LEAD: "lead",
  INTERESTED: "interested",
  SITE_VISIT: "site_visit",
  OFFER: "offer",
  BOOKED: "booked",
  SOLD: "sold",
};
export const PIPELINE_STAGE_LABEL = {
  lead: "Lead",
  interested: "Interested",
  site_visit: "Site Visit",
  offer: "Offer",
  booked: "Booked",
  sold: "Sold",
};
export const PIPELINE_STAGE_ORDER = ["lead", "interested", "site_visit", "offer", "booked", "sold"];

// Interaction types
export const INTERACTION_TYPES = {
  NOTE: "note",
  CALL: "call",
  MEETING: "meeting",
  SITE_VISIT: "site_visit",
  EMAIL: "email",
  WHATSAPP: "whatsapp",
};
export const INTERACTION_TYPE_LABEL = {
  note: "Note",
  call: "Call",
  meeting: "Meeting",
  site_visit: "Site Visit",
  email: "Email",
  whatsapp: "WhatsApp",
};

// Notification types
export const NOTIFICATION_TYPES = {
  DISPUTE_RESOLVED: "dispute_resolved",
  OWNERSHIP_TRANSFERRED: "ownership_transferred",
  CLIENT_REGISTERED: "client_registered",
  DUPLICATE_BLOCKED: "duplicate_blocked",
  FOLLOW_UP_DUE: "follow_up_due",
  SYSTEM: "system",
};

export const AUDIT_ACTIONS = {
  LOGIN: "LOGIN",
  LOGOUT: "LOGOUT",
  CLIENT_SEARCHED: "CLIENT_SEARCHED",
  SEARCH_RATE_LIMITED: "SEARCH_RATE_LIMITED",
  CLIENT_REGISTERED: "CLIENT_REGISTERED",
  DUPLICATE_ATTEMPT: "DUPLICATE_ATTEMPT",
  CLIENT_EDITED: "CLIENT_EDITED",
  OWNERSHIP_TRANSFERRED: "OWNERSHIP_TRANSFERRED",
  BROKER_ADDED: "BROKER_ADDED",
  BROKER_ENABLED: "BROKER_ENABLED",
  BROKER_DISABLED: "BROKER_DISABLED",
  BROKER_PASSWORD_RESET: "BROKER_PASSWORD_RESET",
  DISPUTE_CREATED: "DISPUTE_CREATED",
  DISPUTE_RESOLVED: "DISPUTE_RESOLVED",
  DEMO_RESET: "DEMO_RESET",
  CLIENT_STATUS_CHANGED: "CLIENT_STATUS_CHANGED",
  FOLLOW_UP_SET: "FOLLOW_UP_SET",
  INTERACTION_ADDED: "INTERACTION_ADDED",
  TAG_ADDED: "TAG_ADDED",
  TAG_REMOVED: "TAG_REMOVED",
  PIPELINE_STAGE_CHANGED: "PIPELINE_STAGE_CHANGED",
  CLIENT_DEACTIVATED: "CLIENT_DEACTIVATED",
  CLIENT_REACTIVATED: "CLIENT_REACTIVATED",
  CLIENT_DELETED: "CLIENT_DELETED",
  EXPIRY_WARNING_SENT: "EXPIRY_WARNING_SENT",
  OWNERSHIP_EXPIRED: "OWNERSHIP_EXPIRED",
  RENEWAL_REQUESTED: "RENEWAL_REQUESTED",
  RENEWAL_APPROVED: "RENEWAL_APPROVED",
  RENEWAL_REJECTED: "RENEWAL_REJECTED",
  PROJECT_CREATED: "PROJECT_CREATED",
  PROJECT_UPDATED: "PROJECT_UPDATED",
  BROKER_UPDATED: "BROKER_UPDATED",
  BROKER_KYC_SUBMITTED: "BROKER_KYC_SUBMITTED",
  BROKER_KYC_VERIFIED: "BROKER_KYC_VERIFIED",
  BROKER_KYC_REJECTED: "BROKER_KYC_REJECTED",
  GHL_CONNECTED: "GHL_CONNECTED",
  GHL_DISCONNECTED: "GHL_DISCONNECTED",
  GHL_SYNCED: "GHL_SYNCED",
  GHL_SYNC_FAILED: "GHL_SYNC_FAILED",
  DATA_BACKED_UP: "DATA_BACKED_UP",
  DATA_RESTORED: "DATA_RESTORED",
  ANNOUNCEMENT_CREATED: "ANNOUNCEMENT_CREATED",
};

export const STORAGE_KEYS = {
  session: "cor_v1_session",
  users: "cor_v1_users",
  clients: "cor_v1_clients",
  attempts: "cor_v1_attempts",
  searches: "cor_v1_searches",
  audit: "cor_v1_audit",
  disputes: "cor_v1_disputes",
  meta: "cor_v1_meta",
  notifications: "cor_v1_notifications",
  savedSearches: "cor_v1_savedSearches",
  preferences: "cor_v1_preferences",
  projects: "cor_v1_projects",
  ghlConfig: "cor_v1_ghlConfig",
  ghlSyncLog: "cor_v1_ghlSyncLog",
  leadSources: "cor_v1_leadSources",
  stages: "cor_v1_stages",
  tags: "cor_v1_tags",
  announcements: "cor_v1_announcements",
  renewalRequests: "cor_v1_renewalRequests",
};

export const LOG_LIMIT = 2000;
export const PAGE_SIZE = 10;

export const DEVELOPER = { name: "ravan.ai", url: "https://www.ravan.ai/" };

// Projects
export const PROJECT_STATUS = { ACTIVE: "active", UPCOMING: "upcoming", COMPLETED: "completed", ON_HOLD: "on_hold" };
export const PROJECT_STATUS_LABEL = { active: "Active", upcoming: "Upcoming", completed: "Completed", on_hold: "On Hold" };
export const PROJECT_STATUS_TONE = { active: "green", upcoming: "blue", completed: "grey", on_hold: "orange" };
export const PROPERTY_TYPES = ["Plot", "Flat", "Villa", "Commercial", "Farmhouse"];

export const COUNTRY_CODES = [
  { value: "+91", label: "+91 (IN)", flag: "🇮🇳" },
  { value: "+1", label: "+1 (US)", flag: "🇺🇸" },
  { value: "+44", label: "+44 (UK)", flag: "🇬🇧" },
  { value: "+971", label: "+971 (UAE)", flag: "🇦🇪" },
  { value: "+65", label: "+65 (SG)", flag: "🇸🇬" },
  { value: "+974", label: "+974 (QA)", flag: "🇶🇦" },
  { value: "+968", label: "+968 (OM)", flag: "🇴🇲" },
  { value: "+93", label: "+93 (AF)", flag: "🇦🇫" },
  { value: "+880", label: "+880 (BD)", flag: "🇧🇩" },
  { value: "+94", label: "+94 (LK)", flag: "🇱🇰" },
  { value: "+27", label: "+27 (ZA)", flag: "🇿🇦" },
  { value: "+61", label: "+61 (AU)", flag: "🇦🇺" },
  { value: "+60", label: "+60 (MY)", flag: "🇲🇾" },
];

export const AMENITIES_LIST = [
  "Swimming Pool", "Gym / Fitness Centre", "Clubhouse", "Children's Play Area",
  "24/7 Security", "Power Backup", "Rainwater Harvesting", "Solar Panels",
  "Jogging Track", "Garden / Landscaping", "Indoor Games", "Tennis Court",
  "Spa / Sauna", "Rooftop Terrace", "Banquet Hall", "Covered Parking",
  "EV Charging", "CCTV Surveillance", "Gated Community", "Lift / Elevator",
];

export const PROJECT_FACING = ["North", "South", "East", "West", "North-East", "North-West", "South-East", "South-West"];

// KYC
export const KYC_STATUS = { PENDING: "pending", VERIFIED: "verified", REJECTED: "rejected" };
export const KYC_STATUS_LABEL = { pending: "Pending", verified: "Verified", rejected: "Rejected" };
export const KYC_STATUS_TONE = { pending: "orange", verified: "green", rejected: "red" };

// GHL sync
export const GHL_SYNC_STATUS = { NOT_SYNCED: "not_synced", PENDING: "pending", SYNCED: "synced", FAILED: "failed" };
export const GHL_SYNC_STATUS_LABEL = { not_synced: "Not Synced", pending: "Pending", synced: "Synced", failed: "Failed" };
export const GHL_SYNC_STATUS_TONE = { not_synced: "grey", pending: "orange", synced: "green", failed: "red" };
export const GHL_EMBED_PARAM = "embed";
export const GHL_LOCATION_PARAM = "locationId";
