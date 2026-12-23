/** projectService.js - Project master, unit inventory, client linking. */
import { storage } from "./storage";
import { logService } from "./logService";
import { AppError } from "./errors";
import { STORAGE_KEYS as K, AUDIT_ACTIONS as A, ROLES, PROPERTY_TYPES, PROJECT_STATUS } from "@/config/constants";
import { uid, nowIso } from "@/utils/id";

const projects = () => storage.get(K.projects, []);
const clients = () => storage.get(K.clients, []);

export const projectService = {
  async list() {
    return projects().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async get(id) {
    return projects().find((p) => p.id === id) || null;
  },

  async create(admin, data) {
    const project = {
      id: uid("pr"),
      name: data.name?.trim(),
      location: data.location?.trim() || "",
      city: data.city?.trim() || "",
      state: data.state?.trim() || "",
      country: data.country?.trim() || "India",
      type: data.type || PROPERTY_TYPES[0],
      status: data.status || PROJECT_STATUS.ACTIVE,
      facing: data.facing?.trim() || "",
      priceRange: data.priceRange?.trim() || "",
      startingPrice: data.startingPrice?.trim() || "",
      builder: data.builder?.trim() || "",
      builderAbout: data.builderAbout?.trim() || "",
      reraNo: data.reraNo?.trim() || "",
      description: data.description?.trim() || "",
      launchDate: data.launchDate || null,
      possessionDate: data.possessionDate || null,
      amenities: Array.isArray(data.amenities) ? data.amenities : [],
      configurations: Array.isArray(data.configurations) ? data.configurations : [],
      highlights: data.highlights?.trim() || "",
      images: Array.isArray(data.images) ? data.images : [],
      units: [],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    if (!project.name) throw new AppError("VALIDATION", "Project name is required.");
    if (!project.location) throw new AppError("VALIDATION", "Location is required.");
    storage.set(K.projects, [project, ...projects()]);
    logService.audit(admin.id, A.PROJECT_CREATED, "project", { projectId: project.id, name: project.name });
    return project;
  },

  async update(admin, id, data) {
    const current = projects().find((p) => p.id === id);
    if (!current) throw new AppError("NOT_FOUND", "Project not found.");
    const allowed = ["name", "location", "city", "state", "country", "type", "status", "facing", "priceRange", "startingPrice", "builder", "builderAbout", "reraNo", "description", "launchDate", "possessionDate", "amenities", "configurations", "highlights", "images"];
    const updates = {};
    allowed.forEach((f) => { if (data[f] !== undefined && data[f] !== current[f]) updates[f] = data[f]; });
    if (!Object.keys(updates).length) throw new AppError("VALIDATION", "Nothing was changed.");
    storage.set(K.projects, projects().map((p) => p.id === id ? { ...p, ...updates, updatedAt: nowIso() } : p));
    logService.audit(admin.id, A.PROJECT_UPDATED, "project", { projectId: id, changes: Object.keys(updates) });
    return { success: true };
  },

  async delete(admin, id) {
    const p = projects().find((x) => x.id === id);
    if (!p) throw new AppError("NOT_FOUND", "Project not found.");
    // Unlink clients
    storage.set(K.clients, clients().map((c) => (c.projectId === id ? { ...c, projectId: null, property: "" } : c)));
    storage.set(K.projects, projects().filter((x) => x.id !== id));
    logService.audit(admin.id, A.PROJECT_UPDATED, "project", { projectId: id, action: "deleted" });
    return { success: true };
  },

  // ---- Units ----
  async addUnit(admin, projectId, { unitNumber, type, status = "available", price = 0 }) {
    const proj = projects().find((p) => p.id === projectId);
    if (!proj) throw new AppError("NOT_FOUND", "Project not found.");
    const unit = { id: uid("un"), unitNumber: unitNumber?.trim(), type: type || proj.type, status, price, createdAt: nowIso() };
    if (!unit.unitNumber) throw new AppError("VALIDATION", "Unit number is required.");
    storage.set(K.projects, projects().map((p) => p.id === projectId ? { ...p, units: [...(p.units || []), unit] } : p));
    return unit;
  },

  async updateUnit(admin, projectId, unitId, updates) {
    const proj = projects().find((p) => p.id === projectId);
    if (!proj) throw new AppError("NOT_FOUND", "Project not found.");
    storage.set(K.projects, projects().map((p) => p.id === projectId
      ? { ...p, units: p.units.map((u) => u.id === unitId ? { ...u, ...updates } : u) } : p));
  },

  // ---- Link client to project ----
  async linkClient(admin, clientId, projectId) {
    const client = clients().find((c) => c.id === clientId);
    const proj = projects().find((p) => p.id === projectId);
    if (!client) throw new AppError("NOT_FOUND", "Client not found.");
    if (!proj) throw new AppError("NOT_FOUND", "Project not found.");
    storage.set(K.clients, clients().map((c) => c.id === clientId ? { ...c, projectId, property: proj.name } : c));
    logService.audit(admin.id, A.CLIENT_EDITED, "client", { clientId, projectId });
    return { success: true };
  },

  // ---- Report: project-wise stats ----
  async projectStats() {
    const allProjects = projects();
    const allClients = clients();
    return allProjects.map((p) => ({
      ...p,
      totalClients: allClients.filter((c) => c.projectId === p.id).length,
      bookedClients: allClients.filter((c) => c.projectId === p.id && c.pipelineStage === "booked").length,
      soldClients: allClients.filter((c) => c.projectId === p.id && c.pipelineStage === "sold").length,
    }));
  },
};
