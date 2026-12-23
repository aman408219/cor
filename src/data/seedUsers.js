/** seedUsers.js - Builds the demo users from .env (via env.js). Stored once on first load. */
import { ENV } from "@/config/env";
import { USER_STATUS } from "@/config/constants";

export const buildSeedUsers = () =>
  ENV.demoUsers.map((u, i) => ({
    id: `u_${u.loginId}`,
    name: u.name,
    loginId: u.loginId,
    password: u.password, // DEMO ONLY
    role: u.role,
    phone: `98000000${String(i + 1).padStart(2, "0")}`,
    status: USER_STATUS.ACTIVE,
    createdAt: new Date(Date.now() - 30 * 24 * 3600e3).toISOString(),
    companyName: u.role === "agent" ? "Emperium Sales" : `Firm ${i + 1}`,
    reraNo: `MH${100 + i}20240001`,
    pan: `ABCDE${1000 + i}F`,
    address: `${100 + i * 10}, Demo Street, Mumbai, MH - 400001`,
    bankDetails: `Acc: 12345678${i} | IFSC: DEMO0000${i}`,
    kycStatus: i === 0 ? "verified" : i === 1 ? "verified" : "pending",
    kycSubmittedAt: new Date(Date.now() - 25 * 24 * 3600e3).toISOString(),
    kycVerifiedAt: i < 2 ? new Date(Date.now() - 20 * 24 * 3600e3).toISOString() : null,
    kycRejectedAt: null,
    kycRejectionReason: "",
    kycHistory: i < 2 ? [{ type: "kyc", status: "verified", by: "u_admin", reason: "KYC verified", at: new Date(Date.now() - 20 * 24 * 3600e3).toISOString() }] : [],
  }));
