/** notificationService.js - In-app notifications for the current user. */
import { storage } from "./storage";
import { STORAGE_KEYS, NOTIFICATION_TYPES, CLIENT_STATUS } from "@/config/constants";
import { uid, nowIso } from "@/utils/id";

const K = STORAGE_KEYS;
const all = () => storage.get(K.notifications, []);

export const notificationService = {
  async list(userId) {
    if (!userId) return [];
    return all().filter((n) => n.userId === userId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async getUnreadCount(userId) {
    if (!userId) return 0;
    return all().filter((n) => n.userId === userId && !n.read).length;
  },

  async markRead(userId, id) {
    if (!userId) return;
    storage.set(K.notifications, all().map((n) => (n.id === id && n.userId === userId ? { ...n, read: true } : n)));
  },

  async markAllRead(userId) {
    if (!userId) return;
    storage.set(K.notifications, all().map((n) => (n.userId === userId ? { ...n, read: true } : n)));
  },

  async deleteNotification(userId, id) {
    if (!userId) return;
    storage.set(K.notifications, all().filter((n) => !(n.id === id && n.userId === userId)));
  },

  create({ userId, type, title, message, link }) {
    const entry = { id: uid("n"), userId, type, title, message: message || "", link: link || "", read: false, createdAt: nowIso() };
    storage.set(K.notifications, [entry, ...all()].slice(0, 500));
    return entry;
  },

  notifyEvent(event, data) {
    const allClients = storage.get(K.clients, []);
    const allUsers = storage.get(K.users, []);
    switch (event) {
      case "dispute_resolved": {
        const claimant = allUsers.find((u) => u.id === data.claimedBy);
        const client = allClients.find((c) => c.id === data.clientId);
        if (claimant) this.create({ userId: claimant.id, type: NOTIFICATION_TYPES.DISPUTE_RESOLVED, title: "Dispute resolved", message: `Dispute for ${client?.name || "client"} has been resolved.`, link: "/admin/disputes" });
        break;
      }
      case "ownership_transferred": {
        const client = allClients.find((c) => c.id === data.clientId);
        if (client && data.fromUser) this.create({ userId: data.fromUser, type: NOTIFICATION_TYPES.OWNERSHIP_TRANSFERRED, title: "Client transferred", message: `${client.name} has been transferred to another owner.`, link: "/dashboard/my-registrations" });
        if (client && data.toUser) this.create({ userId: data.toUser, type: NOTIFICATION_TYPES.OWNERSHIP_TRANSFERRED, title: "Client transferred to you", message: `${client.name} is now assigned to you.`, link: "/dashboard/my-registrations" });
        break;
      }
      case "duplicate_blocked": {
        const client = allClients.find((c) => c.id === data.existingClientId);
        if (client) this.create({ userId: client.registeredBy, type: NOTIFICATION_TYPES.DUPLICATE_BLOCKED, title: "Duplicate attempt blocked", message: `Someone tried to register ${client.name}. Your ownership is safe.`, link: "/admin/attempts" });
        break;
      }
      default:
        break;
    }
  }
};
