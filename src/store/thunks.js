/**
 * thunks.js - Every action the UI can dispatch. Each thunk calls a SERVICE (never storage directly),
 * then re-reads the data into Redux with hydrateStore, so the UI always matches what was saved.
 */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { authService } from "@/services/authService";
import { userService } from "@/services/userService";
import { clientService } from "@/services/clientService";
import { logService } from "@/services/logService";
import { disputeService } from "@/services/disputeService";
import { notificationService } from "@/services/notificationService";
import { seedService } from "@/services/seedService";
import { expiryService } from "@/services/expiryService";
import { projectService } from "@/services/projectService";
import { ghlService } from "@/services/ghlService";
import { serializeError } from "@/services/errors";
import { setUser, setHydrated } from "./slices/authSlice";
import { setUsers } from "./slices/usersSlice";
import { setClients } from "./slices/clientsSlice";
import { setProjects } from "./slices/projectsSlice";
import { setLogs } from "./slices/logsSlice";
import { setDisputes } from "./slices/disputesSlice";

/** Loads everything the current user may see from the services into Redux.
 *  All services read from localStorage — running them in parallel cuts the sequential
 *  await chain, so login / page-load feels noticeably faster. */
export const hydrateStore = createAsyncThunk("app/hydrate", async (_, { dispatch }) => {
  try {
    expiryService.enforce();
    await seedService.ensureSeeded();
    const user = await authService.restore();
    dispatch(setUser(user));
    const [users, clients, disputes, projects] = await Promise.all([
      userService.list(user),
      clientService.list(user),
      disputeService.list(user),
      projectService.list(),
    ]);
    // Sweep first so the logs read below never includes attempts for settled disputes.
    disputeService.sweepSettledAttempts();
    const logs = await logService.list(user);
    dispatch(setUsers(users));
    dispatch(setClients(clients));
    dispatch(setLogs(logs));
    dispatch(setDisputes(disputes));
    dispatch(setProjects(projects));
  } catch (error) {
    console.error("App hydration failed", error);
    dispatch(setUser(null));
  } finally {
    dispatch(setHydrated());
  }
});

const action = (name, fn) =>
  createAsyncThunk(name, async (arg, { getState, dispatch, rejectWithValue }) => {
    try {
      const result = await fn(arg, getState().auth.user);
      await dispatch(hydrateStore());
      return result;
    } catch (e) {
      return rejectWithValue(serializeError(e));
    }
  });

// Auth
export const login = action("auth/login", ({ loginId, password }) => authService.login(loginId, password));
export const logout = action("auth/logout", (_, user) => authService.logout(user?.id));

// Clients
export const checkClient = action("clients/check", (phone, user) => clientService.check(user, phone));
export const registerClient = action("clients/register", (form, user) => clientService.register(user, form));
export const updateClient = action("clients/update", ({ id, changes, reason }, user) => clientService.update(user, id, changes, reason));
export const deleteClient = action("clients/delete", (id, user) => clientService.remove(user, id));
export const transferOwnership = action("clients/transfer", ({ id, newOwnerId, reason }, user) => clientService.transferOwnership(user, id, newOwnerId, reason));
export const setClientStatus = action("clients/setStatus", ({ id, status, reason }, user) => clientService.setStatus(user, id, status, reason));
export const setClientPipelineStage = action("clients/setPipelineStage", ({ id, stage, reason }, user) => clientService.setPipelineStage(user, id, stage, reason));
export const addClientTag = action("clients/addTag", ({ id, tag }, user) => clientService.addTag(user, id, tag));
export const removeClientTag = action("clients/removeTag", ({ id, tag }, user) => clientService.removeTag(user, id, tag));
export const setClientFollowUp = action("clients/setFollowUp", ({ id, date, reason }, user) => clientService.setFollowUp(user, id, date, reason));
export const addClientInteraction = action("clients/addInteraction", ({ id, type, text }, user) => clientService.addInteraction(user, id, type, text));
export const findPossibleDuplicates = action("clients/findDuplicates", ({ name, excludeId }) => clientService.findPossibleDuplicates(name, excludeId));
export const exportAllData = action("data/export", () => clientService.exportAll());

// Brokers
export const addBroker = action("users/add", (data, user) => userService.add(user, data));
export const setBrokerStatus = action("users/status", ({ userId, status }, user) => userService.setStatus(user, userId, status));
export const resetBrokerPassword = action("users/password", ({ userId, password }, user) => userService.resetPassword(user, userId, password));

// Disputes
export const createDispute = action("disputes/create", (data, user) => disputeService.create(user, data));
export const resolveDispute = action("disputes/resolve", ({ id, outcome, reason }, user) => disputeService.resolve(user, id, { outcome, reason }));

// Notifications
export const loadNotifications = createAsyncThunk("notifications/load", async (_, { getState, dispatch }) => {
  const user = getState().auth.user;
  const items = await notificationService.list(user?.id);
  return items;
});
export const markNotificationRead = createAsyncThunk("notifications/markRead", async ({ id }, { getState, dispatch }) => {
  const user = getState().auth.user;
  await notificationService.markRead(user?.id, id);
  return await notificationService.list(user?.id);
});
export const markAllNotificationsRead = createAsyncThunk("notifications/markAllRead", async (_, { getState, dispatch }) => {
  const user = getState().auth.user;
  await notificationService.markAllRead(user?.id);
  return await notificationService.list(user?.id);
});
export const deleteNotification = createAsyncThunk("notifications/delete", async ({ id }, { getState, dispatch }) => {
  const user = getState().auth.user;
  await notificationService.deleteNotification(user?.id, id);
  return await notificationService.list(user?.id);
});

// Demo
export const resetDemoData = action("demo/reset", (_, user) => seedService.reset(user));

export const updateBrokerKyc = action("users/kyc", ({ userId, status, reason }, user) => userService.updateKyc(user, userId, status, reason));
export const submitKyc = action("users/submitKyc", ({ reraNo, pan, address, bankDetails }, user) => userService.submitKyc(user, { reraNo, pan, address, bankDetails }));

// Projects
export const listProjects = action("projects/list", (_, user) => projectService.list());
export const createProject = action("projects/create", (data, user) => projectService.create(user, data));
export const updateProject = action("projects/update", ({ id, data }, user) => projectService.update(user, id, data));
export const deleteProject = action("projects/delete", ({ id }, user) => projectService.delete(user, id));
export const linkClientProject = action("projects/link", ({ clientId, projectId }, user) => projectService.linkClient(user, clientId, projectId));
export const projectStats = action("projects/stats", (_, user) => projectService.projectStats());

// Expiry
export const enforceExpiry = action("expiry/enforce", () => expiryService.enforce());
export const requestRenewal = action("expiry/requestRenewal", ({ clientId, reason }, user) => expiryService.requestRenewal(user, clientId, reason));
export const approveRenewal = action("expiry/approveRenewal", ({ clientId }, user) => expiryService.approveRenewal(user, clientId));
export const rejectRenewal = action("expiry/rejectRenewal", ({ clientId, reason }, user) => expiryService.rejectRenewal(user, clientId, reason));

// GHL
export const getGhlConfig = action("ghl/config", () => ghlService.getConfig());
export const saveGhlConfig = action("ghl/saveConfig", (data, user) => ghlService.saveConfig(user, data));
export const disconnectGhl = action("ghl/disconnect", (_, user) => ghlService.disconnect(user));
export const syncClientToGhl = action("ghl/syncClient", (client) => ghlService.syncClient(client));
export const getGhlSyncLog = action("ghl/syncLog", () => ghlService.allSyncLog());

// Disputes - broker raise
export const raiseDispute = action("disputes/raise", ({ clientId, note, evidence }, user) => disputeService.raise(user, { clientId, note, evidence }));
export const addDisputeComment = action("disputes/comment", ({ disputeId, comment }, user) => disputeService.addComment(user, disputeId, comment));
export const updateDisputeStatus = action("disputes/updateStatus", ({ id, status }, user) => disputeService.updateStatus(user, id, status));
export const listMyDisputes = action("disputes/mine", (_, user) => disputeService.listByClaimant(user.id));
