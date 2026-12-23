"use client";
/** admin/projects/page.jsx - Project master + inventory management. */
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Trash2, Edit, MapPin, IndianRupee, CalendarDays } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import ProjectForm from "@/components/admin/projects/ProjectForm";
import { listProjects, createProject, updateProject, deleteProject } from "@/store/thunks";
import { PROJECT_STATUS_LABEL, PROPERTY_TYPES, PROJECT_STATUS_TONE, AMENITIES_LIST } from "@/config/constants";
import toast from "react-hot-toast";

export default function ProjectsPage() {
  const dispatch = useDispatch();
  const projects = useSelector((s) => s.projects?.items || []);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => { dispatch(listProjects()).then(() => setLoading(false)); }, [dispatch]);

  const handleDelete = async () => {
    await dispatch(deleteProject({ id: deleteId }));
    toast.success("Project deleted.");
    setDeleteId(null);
  };

  const handleCreate = async (data) => {
    await dispatch(createProject(data));
    toast.success("Project created.");
    setShowForm(false);
  };

  const handleUpdate = async (data) => {
    await dispatch(updateProject({ id: editing.id, data }));
    toast.success("Project updated.");
    setEditing(null);
  };

  const filtered = projects.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || (p.city || "").toLowerCase().includes(search.toLowerCase()) || (p.builder || "").toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="py-8 text-center text-ink-muted">Loading projects...</div>;

  return (
    <div>
      <PageHeader title="Projects" subtitle="Manage property projects and units.">
        <Button icon={Plus} onClick={() => setShowForm(true)}>New Project</Button>
      </PageHeader>

      {projects.length === 0 ? (
        <Card><p className="py-8 text-center text-[15px] text-ink-muted">No projects yet. Create your first project to link clients.</p></Card>
      ) : (
        <>
          <div className="mb-4"><Input placeholder="Search projects..." value={search} onChange={setSearch} /></div>
          <div className="grid gap-gridgap md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => (
              <Card key={p.id} accent={PROJECT_STATUS_TONE[p.status] || "blue"} className="!p-0 overflow-hidden">
                {/* Image banner */}
                {(p.images || []).length > 0 && (
                  <div className="relative h-44 bg-page">
                    <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                    <span className="absolute top-3 right-3 rounded-pill px-2 py-0.5 text-[12px] font-medium capitalize bg-white/90 text-ink">{PROJECT_STATUS_LABEL[p.status] || p.status}</span>
                  </div>
                )}
                <div className="p-cardpad">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold truncate">{p.name}</h3>
                      {p.builder && <p className="text-[12px] text-ink-muted font-medium">{p.builder}</p>}
                    </div>
                    <span className="rounded-pill border border-card-border bg-page px-2 py-0.5 text-[12px] font-medium capitalize shrink-0">{PROJECT_STATUS_LABEL[p.status] || p.status}</span>
                  </div>

                  {(p.location || p.city) && (
                    <p className="text-[13px] text-ink-muted mt-1.5 flex items-center gap-1"><MapPin className="h-3.5 w-3.5 shrink-0" />{p.location}{p.city && p.location ? `, ${p.city}` : p.city}</p>
                  )}

                  {(p.priceRange || p.startingPrice) && (
                    <p className="text-[13px] text-ink-muted mt-1 flex items-center gap-1"><IndianRupee className="h-3.5 w-3.5 shrink-0" />{p.priceRange || p.startingPrice}</p>
                  )}

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    <span className="rounded-pill border border-card-border bg-page px-2 py-0.5 text-[11px]">{p.type}</span>
                    {p.facing && <span className="rounded-pill border border-card-border bg-page px-2 py-0.5 text-[11px]">{p.facing}</span>}
                    {p.reraNo && <span className="rounded-pill border border-card-border bg-page px-2 py-0.5 text-[11px]">RERA</span>}
                    {p.launchDate && <span className="rounded-pill border border-card-border bg-page px-2 py-0.5 text-[11px] flex items-center gap-1"><CalendarDays className="h-3 w-3" />{new Date(p.launchDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</span>}
                  </div>

                  {(p.amenities || []).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {(p.amenities || []).slice(0, 4).map((a) => (
                        <span key={a} className="text-[11px] rounded bg-gold/8 text-gold px-1.5 py-0.5">{a}</span>
                      ))}
                      {(p.amenities || []).length > 4 && <span className="text-[11px] text-ink-muted">+{(p.amenities || []).length - 4} more</span>}
                    </div>
                  )}

                  {p.configurations && Array.isArray(p.configurations) && p.configurations.length > 0 && (
                    <div className="mt-3 space-y-1">
                      {p.configurations.map((cfg, i) => (
                        <div key={i} className="flex items-center justify-between text-[12px] text-ink-muted bg-page rounded-item px-2.5 py-1.5">
                          <span className="font-medium text-ink">{cfg.type}</span>
                          <span>{cfg.size}{cfg.price ? ` · ${cfg.price}` : ""}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setEditing(p)}><Edit className="h-3.5 w-3.5" /> Edit</Button>
                    <Button size="sm" variant="danger" onClick={() => setDeleteId(p.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Create Modal */}
      {showForm && (
        <Modal open onClose={() => setShowForm(false)} title="New Project" size="md">
          <ProjectForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </Modal>
      )}

      {/* Edit Modal */}
      {editing && (
        <Modal open onClose={() => setEditing(null)} title="Edit Project" size="md">
          <ProjectForm project={editing} onSubmit={handleUpdate} onCancel={() => setEditing(null)} />
        </Modal>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <ConfirmDialog open onClose={() => setDeleteId(null)} onConfirm={handleDelete} tone="danger" title="Delete project?" message="This will unlink all clients from this project. This action cannot be undone." />
      )}
    </div>
  );
}
