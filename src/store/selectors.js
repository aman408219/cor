/** selectors.js - Memoized (createSelector) read helpers. */
import { createSelector } from "@reduxjs/toolkit";
import { isToday } from "@/utils/date";
import { DISPUTE_STATUS, USER_STATUS, ROLES, CLIENT_STATUS, CLIENT_STATUS_LABEL, CLIENT_STATUS_TONE, PROJECT_STATUS, EXPIRY_STATUS } from "@/config/constants";

const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
const clients = (s) => s.clients.items;
const users = (s) => s.users.items;
const attempts = (s) => s.logs.attempts;
const searches = (s) => s.logs.searches;
const audit = (s) => s.logs.audit;
const disputes = (s) => s.disputes.items;
const notifications = (s) => s.notifications?.items || [];

export const selectCurrentUser = (s) => s.auth.user;
export const selectRole = (s) => s.auth.user?.role ?? null;
export const selectHydrated = (s) => s.auth.hydrated;
export const selectClients = (s) => s.clients.items;

export const selectUsersById = createSelector([users], (u) => Object.fromEntries(u.map((x) => [x.id, x])));
export const selectBrokerOptions = createSelector([users], (u) =>
  u.filter((x) => x.role !== ROLES.ADMIN && x.status === USER_STATUS.ACTIVE).map((x) => ({ value: x.id, label: `${x.name} (${x.role})` })));

export const selectMyClients = createSelector([clients, selectCurrentUser], (c, u) =>
  c.filter((x) => x.registeredBy === u?.id).sort(byNewest));

export const selectMyStats = createSelector([selectMyClients, searches, attempts, selectCurrentUser], (mine, se, at, u) => ({
  registrations: mine.length,
  searchesToday: se.filter((x) => x.searchedBy === u?.id && isToday(x.createdAt)).length,
  duplicatesBlocked: at.filter((x) => x.attemptedBy === u?.id).length,
  lastRegistered: mine[0]?.createdAt ?? null,
  followUpsDue: mine.filter((c) => c.nextFollowUp && new Date(c.nextFollowUp) <= new Date() && c.status === CLIENT_STATUS.ACTIVE).length,
}));

export const selectAdminStats = createSelector([clients, users, attempts, disputes, notifications], (c, u, a, d, n) => ({
  totalClients: c.length,
  activeBrokers: u.filter((x) => x.role === ROLES.BROKER && x.status === USER_STATUS.ACTIVE).length,
  duplicateAttempts: a.length,
  openDisputes: d.filter((x) => x.status === DISPUTE_STATUS.OPEN).length,
  coldLeads: c.filter((x) => x.status === CLIENT_STATUS.COLD_LEAD).length,
  followUpsDue: c.filter((x) => x.nextFollowUp && new Date(x.nextFollowUp) <= new Date() && x.status === CLIENT_STATUS.ACTIVE).length,
}));

export const makeSelectRecentRegistrations = () =>
  createSelector([clients, selectUsersById, (_, n) => n], (c, byId, n) =>
    [...c].sort(byNewest).slice(0, n).map((x) => ({ ...x, ownerName: byId[x.registeredBy]?.name ?? "Unknown" })));

export const makeSelectRecentActivity = () =>
  createSelector([audit, selectUsersById, (_, n) => n], (a, byId, n) =>
    [...a].sort(byNewest).slice(0, n).map((x) => ({ ...x, userName: byId[x.userId]?.name ?? "Unknown" })));

/** filters: { search, broker, source, from, to, status } (all optional; from/to are "YYYY-MM-DD"). */
export const makeSelectFilteredClients = () =>
  createSelector([clients, selectUsersById, (_, f) => f], (c, byId, f = {}) => {
    const q = (f.search || "").trim().toLowerCase();
    const from = f.from ? new Date(f.from).getTime() : null;
    const to = f.to ? new Date(f.to).getTime() + 86_400_000 : null;
    return c
      .filter((x) => !q || x.name.toLowerCase().includes(q) || x.phoneNormalized.includes(q.replace(/\D/g, "") || "\u0000"))
      .filter((x) => !f.broker || x.registeredBy === f.broker)
      .filter((x) => !f.source || x.source === f.source)
      .filter((x) => !f.status || x.status === f.status)
      .filter((x) => !f.stage || x.pipelineStage === f.stage)
      .filter((x) => (from === null || new Date(x.createdAt) >= from) && (to === null || new Date(x.createdAt) < to))
      .sort(byNewest)
      .map((x) => ({ ...x, ownerName: byId[x.registeredBy]?.name ?? "Unknown" }));
  });

const named = (byId, id) => byId[id]?.name ?? "Unknown";
export const selectAttemptsWithDetails = createSelector([attempts, selectUsersById, clients], (a, byId, c) =>
  [...a].sort(byNewest).map((x) => {
    const client = c.find((y) => y.id === x.existingClientId);
    return { ...x, clientName: client?.name ?? "Unknown", attemptedByName: named(byId, x.attemptedBy), ownerName: client ? named(byId, client.registeredBy) : "Unknown" };
  }));
export const selectSearchesWithDetails = createSelector([searches, selectUsersById], (s, byId) =>
  [...s].sort(byNewest).map((x) => ({ ...x, searchedByName: named(byId, x.searchedBy) })));
export const selectNotificationItems = createSelector([notifications, selectCurrentUser], (n, u) =>
  n.filter((x) => !u || x.userId === u.id).sort(byNewest));
export const selectUnreadNotificationCount = createSelector([selectNotificationItems], (n) => n.filter((x) => !x.read).length);

/** filters: { user, action, from, to } */
export const makeSelectFilteredAudit = () =>
  createSelector([audit, selectUsersById, (_, f) => f], (a, byId, f = {}) => {
    const from = f.from ? new Date(f.from).getTime() : null;
    const to = f.to ? new Date(f.to).getTime() + 86_400_000 : null;
    return a
      .filter((x) => (!f.user || x.userId === f.user) && (!f.action || x.action === f.action))
      .filter((x) => (from === null || new Date(x.createdAt) >= from) && (to === null || new Date(x.createdAt) < to))
      .sort(byNewest)
      .map((x) => ({ ...x, userName: named(byId, x.userId) }));
  });

// ---- Projects ----
export const selectProjects = (s) => s.projects?.items || [];
export const selectProjectById = (id) => createSelector([selectProjects], (p) => p.find((x) => x.id === id));

// ---- Expiry ----
export const selectExpiryInfo = (clientId) => createSelector([clients], (cs) => {
  const c = cs.find((x) => x.id === clientId);
  if (!c?.expiresAt) return null;
  const daysLeft = Math.ceil((new Date(c.expiresAt) - Date.now()) / 86_400_000);
  const status = c.status === "dead_lead" ? null : daysLeft <= 0 ? EXPIRY_STATUS.EXPIRED : daysLeft <= 5 ? EXPIRY_STATUS.EXPIRING_SOON : c.renewalRequested ? EXPIRY_STATUS.RENEWAL_REQUESTED : EXPIRY_STATUS.ACTIVE;
  return { expiresAt: c.expiresAt, daysLeft, status, renewalRequested: c.renewalRequested || false };
});
export const selectExpiringClients = createSelector([clients], (cs) => cs.filter((c) => c.expiresAt && c.status !== "dead_lead").map((c) => ({ ...c, _daysLeft: Math.ceil((new Date(c.expiresAt) - Date.now()) / 86_400_000) })).sort((a, b) => a._daysLeft - b._daysLeft));
export const selectRenewalRequests = createSelector([clients], (cs) => cs.filter((c) => c.renewalRequested).sort((a, b) => new Date(a.renewalRequestedAt) - new Date(b.renewalRequestedAt)));

// ---- GHL ----
export const selectGhlConfig = (s) => s.ghlConfig || null;
export const selectGhlSyncLog = (s) => s.ghlSyncLog?.items || [];
export const selectClientSyncStatus = (clientId) => createSelector([clients], (cs) => {
  const c = cs.find((x) => x.id === clientId);
  return c ? { status: c.ghlSyncStatus || "not_synced", syncedAt: c.ghlSyncedAt } : null;
});

// ---- Disputes with details ----
export const selectDisputesWithDetails = createSelector([disputes, selectUsersById, clients], (d, byId, cs) =>
  [...d].sort(byNewest).map((x) => ({ ...x, claimedByName: named(byId, x.claimedBy), ownerName: cs.find((y) => y.id === x.clientId) ? named(byId, cs.find((y) => y.id === x.clientId).registeredBy) : "Unknown", clientName: cs.find((y) => y.id === x.clientId)?.name ?? "Unknown" })));

// ---- My disputes (for broker) ----
export const selectMyDisputes = createSelector([selectDisputesWithDetails, selectCurrentUser], (ds, u) => ds.filter((d) => d.claimedBy === u?.id || ds.find((c) => c.id === d.clientId)?.registeredBy === u?.id).sort(byNewest));
