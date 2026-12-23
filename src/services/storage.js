/** storage.js - The ONLY file that touches localStorage. Safe on the server and never throws on bad JSON. */
const PREFIX = "cor_v1_";
const ok = () => typeof window !== "undefined";

export const storage = {
  get(key, fallback = null) {
    if (!ok()) return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    if (!ok()) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("Storage write failed", e);
    }
  },
  remove(key) {
    if (ok()) window.localStorage.removeItem(key);
  },
  /** Returns approximate usage in bytes. */
  usage() {
    if (!ok()) return 0;
    let total = 0;
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith(PREFIX)) {
        total += (window.localStorage.getItem(key) || "").length * 2;
      }
    }
    return total;
  },
  /** Removes every key this app owns. */
  clearApp() {
    if (!ok()) return;
    Object.keys(window.localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => window.localStorage.removeItem(k));
  },
};
