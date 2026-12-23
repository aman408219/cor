/**
 * phone.js - Phone normalization. A phone number is the unique identity of a client.
 * Strips spaces, dashes and brackets, accepts +91 / 91 / 0 prefixes, and compares on the last 10 digits.
 */
import { ENV } from "@/config/env";

/** Returns the 10-digit number, or "" if the input is not a valid phone. */
export function normalizePhone(input = "", cc = ENV.defaultCountryCode) {
  const digits = String(input).replace(/\D/g, "");
  const countryCode = cc.replace(/\D/g, "");
  if (digits.length === 10) return digits;
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  if (digits.length === 10 + countryCode.length && digits.startsWith(countryCode)) return digits.slice(-10);
  if (digits.length === 10 + countryCode.length + 1 && digits.startsWith("0" + countryCode)) return digits.slice(-10);
  if (digits.length > 10) return digits.slice(-10);
  return "";
}

export const isValidPhone = (input) => normalizePhone(input) !== "";

/** "9876543210" -> "+91 98765 43210" */
export function formatPhone(p, cc = ENV.defaultCountryCode) {
  const countryCode = cc.replace(/\D/g, "");
  const digits = String(p).replace(/\D/g, "");
  if (digits.length === 10) return `${cc} ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length > 10 && digits.endsWith(digits.slice(-10))) return `${cc} ${digits.slice(-10, -5)} ${digits.slice(-5)}`;
  return digits;
}
