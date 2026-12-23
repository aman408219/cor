/** userService.js - Broker/agent management (admin only). Passwords are demo-only plain text in storage. */
import { storage } from "./storage";
import { logService } from "./logService";
import { toPublicUser } from "./authService";
import { AppError, requireAdmin } from "./errors";
import { STORAGE_KEYS as K, AUDIT_ACTIONS as A, ROLES, USER_STATUS, KYC_STATUS } from "@/config/constants";
import { uid, nowIso } from "@/utils/id";

const all = () => storage.get(K.users, []);

export const userService = {
  /** Admin gets everyone; others only themselves. */
  async list(user) {
    if (!user) return [];
    return (user.role === ROLES.ADMIN ? all() : all().filter((u) => u.id === user.id)).map(toPublicUser);
  },

  async add(admin, { name, loginId, phone, password, role = ROLES.BROKER, companyName, reraNo, pan, address, bankDetails }) {
    requireAdmin(admin);
    if (!name?.trim() || !loginId?.trim() || !password) throw new AppError("VALIDATION", "Name, login ID and password are required.");
    if (all().some((u) => u.loginId.toLowerCase() === loginId.trim().toLowerCase())) throw new AppError("DUPLICATE_LOGIN", "That login ID is already taken.");
    const user = { id: uid("u"), name: name.trim(), loginId: loginId.trim(), password, role, phone: phone || "", status: USER_STATUS.ACTIVE, createdAt: nowIso(), companyName: companyName?.trim() || "", reraNo: reraNo?.trim() || "", pan: pan?.trim() || "", address: address?.trim() || "", bankDetails: bankDetails?.trim() || "", kycStatus: KYC_STATUS.PENDING, kycSubmittedAt: null, kycVerifiedAt: null, ghlOwnerId: null, avatar: null, preferences: { darkMode: false, language: "en" } };
    storage.set(K.users, [...all(), user]);
    logService.audit(admin.id, A.BROKER_ADDED, "user", { userId: user.id, loginId: user.loginId });
    return toPublicUser(user);
  },

  async setStatus(admin, userId, status) {
    requireAdmin(admin);
    if (userId === admin.id) throw new AppError("VALIDATION", "You can't disable your own account.");
    storage.set(K.users, all().map((u) => (u.id === userId ? { ...u, status } : u)));
    logService.audit(admin.id, status === USER_STATUS.ACTIVE ? A.BROKER_ENABLED : A.BROKER_DISABLED, "user", { userId });
  },

  async resetPassword(admin, userId, password) {
    requireAdmin(admin);
    if (!password || password.length < 6) throw new AppError("VALIDATION", "Password must be at least 6 characters.");
    const target = all().find((u) => u.id === userId);
    if (target && target.password === password) throw new AppError("DUPLICATE_PASSWORD", "Enter a new password different from the current one.");
    storage.set(K.users, all().map((u) => (u.id === userId ? { ...u, password } : u)));
    logService.audit(admin.id, A.BROKER_PASSWORD_RESET, "user", { userId });
  },

  // ---- KYC ----
  async updateKyc(admin, userId, status, reason) {
    requireAdmin(admin);
    const u = all().find((x) => x.id === userId);
    if (!u) throw new AppError("NOT_FOUND", "User not found.");
    if (!Object.values(KYC_STATUS).includes(status)) throw new AppError("VALIDATION", "Invalid KYC status.");
    const entry = { type: "kyc", status, by: admin.id, reason: reason?.trim() || "", at: nowIso() };
    const updates = {
      kycStatus: status,
      kycVerifiedAt: status === KYC_STATUS.VERIFIED ? nowIso() : u.kycVerifiedAt,
      kycRejectedAt: status === KYC_STATUS.REJECTED ? nowIso() : u.kycRejectedAt,
      kycRejectionReason: status === KYC_STATUS.REJECTED ? reason?.trim() : u.kycRejectionReason,
      kycHistory: [...(u.kycHistory || []), entry],
    };
    storage.set(K.users, all().map((x) => (x.id === userId ? { ...x, ...updates } : x)));
    logService.audit(admin.id, status === KYC_STATUS.VERIFIED ? A.BROKER_KYC_VERIFIED : status === KYC_STATUS.REJECTED ? A.BROKER_KYC_REJECTED : A.BROKER_KYC_SUBMITTED, "user", { userId, status });
  },
  async submitKyc(user, { reraNo, pan, address, bankDetails }) {
    if (!user) throw new AppError("FORBIDDEN", "You must be logged in.");
    const users = all();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx === -1) throw new AppError("NOT_FOUND", "User not found.");
    const current = users[idx];
    if (!reraNo?.trim() || !pan?.trim() || !address?.trim() || !bankDetails?.trim()) {
      throw new AppError("VALIDATION", "All KYC fields (RERA, PAN, Address, Bank) are required.");
    }
    const updated = {
      ...current,
      reraNo: reraNo.trim(),
      pan: pan.trim(),
      address: address.trim(),
      bankDetails: bankDetails.trim(),
      kycStatus: KYC_STATUS.PENDING,
      kycSubmittedAt: nowIso(),
      kycHistory: [...(current.kycHistory || []), { type: "kyc", status: "pending", by: user.id, reason: "Resubmitted", at: nowIso() }],
    };
    users[idx] = updated;
    storage.set(K.users, users);
    return toPublicUser(updated);
  },
};
