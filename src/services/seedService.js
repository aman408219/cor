/** seedService.js - Seeds demo data on first load, and resets it on request (admin Settings). */
import { storage } from "./storage";
import { logService } from "./logService";
import { requireAdmin } from "./errors";
import { STORAGE_KEYS as K, AUDIT_ACTIONS as A } from "@/config/constants";
import { buildSeedUsers } from "@/data/seedUsers";
import { buildSeedData } from "@/data/seedData";
import { expiryService } from "./expiryService";

// Bump this whenever the shape of stored data changes, to force a clean
// wipe + reseed in already-running browsers. The sample-data seed was
// removed, so version 2 = start from an empty slate.
const SEED_VERSION = 2;

function seed() {
  const users = buildSeedUsers();
  const d = buildSeedData(users);
  storage.set(K.users, users);
  storage.set(K.clients, d.clients);
  storage.set(K.attempts, d.attempts);
  storage.set(K.searches, d.searches);
  storage.set(K.audit, d.audit);
  storage.set(K.disputes, d.disputes);
  storage.set(K.notifications, d.notifications || []);
  storage.set(K.savedSearches, d.savedSearches || []);
  storage.set(K.meta, { seeded: true, nextSeq: d.nextSeq, seedVersion: SEED_VERSION });
  storage.set(K.projects, []);
  storage.set(K.ghlConfig, null);
  storage.set(K.ghlSyncLog, []);
  storage.set(K.leadSources, ["Walk-in", "Referral", "Ad", "Website", "Social Media", "Other"]);
  storage.set(K.tags, ["Hot", "Warm", "Cold", "VIP", "NRI", "Referral"]);
  storage.set(K.renewalRequests, []);
}

export const seedService = {
  /** Runs once: reseeds when empty, when data is stale, or when the seed version bumps. */
  async ensureSeeded() {
    const users = storage.get(K.users, []);
    const meta = storage.get(K.meta) || {};
    // A version bump forces a clean wipe (e.g. sample data removed).
    const versionOutdated = meta.seedVersion !== SEED_VERSION;
    // Detect browsers that have stale data missing newer fields (e.g. kycStatus).
    const needsReseed = versionOutdated
      || !meta.seeded
      || !Array.isArray(users)
      || users.length === 0
      || !users.every((u) => typeof u.kycStatus === "string");
    if (needsReseed) seed();
  },
  /** Wipes all app data, reseeds, keeps the admin logged in. */
  async reset(admin) {
    requireAdmin(admin);
    const session = storage.get(K.session);
    storage.clearApp();
    if (session) storage.set(K.session, session);
    seed();
    logService.audit(admin.id, A.DEMO_RESET, "system");
  },
};
