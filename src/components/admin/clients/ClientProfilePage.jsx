"use client";
/** ClientProfilePage.jsx - Dedicated client profile page with tabs. */
import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useAuth } from "@/hooks/useAuth";
import { clientService } from "@/services/clientService";
import { CLIENT_STATUS, CLIENT_STATUS_LABEL, CLIENT_STATUS_TONE, PIPELINE_STAGE_LABEL, INTERACTION_TYPE_LABEL } from "@/config/constants";
import { formatRecordNo } from "@/utils/id";
import { formatPhone } from "@/utils/phone";
import { formatDateTime } from "@/utils/date";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import { ArrowLeft, UserCheck, GitBranch, MessageSquare, Settings2 } from "lucide-react";

const TABS = [
  { id: "details", label: "Details", icon: UserCheck },
  { id: "history", label: "History", icon: GitBranch },
  { id: "interactions", label: "Interactions", icon: MessageSquare },
  { id: "actions", label: "Actions", icon: Settings2 },
];

export default function ClientProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const clients = useSelector((s) => s.clients.items);
  const users = useSelector((s) => s.users.items);

  const client = useMemo(() => clients.find((c) => c.id === params.id), [clients, params.id]);
  const owner = useMemo(() => users.find((u) => u.id === client?.registeredBy), [users, client]);
  const isAdmin = user?.role === "admin";

  const [tab, setTab] = useState("details");
  const [interactionType, setInteractionType] = useState("note");
  const [interactionText, setInteractionText] = useState("");
  const [newTag, setNewTag] = useState("");
  const [actionOpen, setActionOpen] = useState(false);

  // Action form state
  const [statusTarget, setStatusTarget] = useState("");
  const [stageTarget, setStageTarget] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpReason, setFollowUpReason] = useState("");
  const [reason, setReason] = useState("");
  const [actionError, setActionError] = useState("");

  if (!client) {
    return <div className="p-6"><Card><p className="text-ink-muted">Client not found.</p></Card></div>;
  }

  const handleAddInteraction = async () => {
    if (!interactionText.trim()) return;
    await clientService.addInteraction(user, client.id, interactionType, interactionText);
    setInteractionText("");
  };

  const handleAddTag = async () => {
    if (!newTag.trim()) return;
    try { await clientService.addTag(user, client.id, newTag.trim().toLowerCase()); setNewTag(""); } catch { /* ignore */ }
  };

  const doStatusChange = async () => {
    if (!reason.trim()) { setActionError("Reason is required."); return; }
    try { await clientService.setStatus(user, client.id, statusTarget, reason); setActionOpen(false); setReason(""); setActionError(""); } catch (e) { setActionError(e.message); }
  };

  const doPipelineChange = async () => {
    if (!reason.trim()) { setActionError("Reason is required."); return; }
    try { await clientService.setPipelineStage(user, client.id, stageTarget, reason); setActionOpen(false); setReason(""); setActionError(""); } catch (e) { setActionError(e.message); }
  };

  const doFollowUp = async () => {
    if (!followUpDate) return;
    try { await clientService.setFollowUp(user, client.id, followUpDate, followUpReason); setActionOpen(false); setFollowUpDate(""); setFollowUpReason(""); } catch { /* ignore */ }
  };

  const allStatuses = Object.entries(CLIENT_STATUS_LABEL).filter(([k]) => k !== client.status).map(([k, v]) => ({ value: k, label: v }));
  const nextStages = (() => {
    const order = ["lead", "interested", "site_visit", "offer", "booked", "sold"];
    const idx = order.indexOf(client.pipelineStage || "lead");
    return order.slice(idx + 1).map((k) => ({ value: k, label: PIPELINE_STAGE_LABEL[k] || k }));
  })();

  return (
    <div className="space-y-gridgap">
      <PageHeader title={client.name} subtitle={`Record ${formatRecordNo(client.seq)}`}>
        <Button variant="secondary" icon={ArrowLeft} onClick={() => router.back()}>Back</Button>
      </PageHeader>

      {/* Status badges */}
      <div className="flex flex-wrap gap-2">
        <Badge tone={CLIENT_STATUS_TONE[client.status] || "green"}>{CLIENT_STATUS_LABEL[client.status] || client.status}</Badge>
        <Badge tone="blue">{PIPELINE_STAGE_LABEL[client.pipelineStage] || client.pipelineStage}</Badge>
        {client.nextFollowUp && <Badge tone="amber">Follow-up: {formatDateTime(client.nextFollowUp)}</Badge>}
      </div>

      {/* Tags */}
      <Card>
        <h3 className="text-item-title font-serif mb-3">Tags</h3>
        <div className="flex flex-wrap items-center gap-2">
          {(client.tags || []).map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5 rounded-pill border border-pill-border bg-pill px-3 py-1 text-meta text-ink">
              {t}
              {isAdmin && <button onClick={async () => { await clientService.removeTag(user, client.id, t); }} className="text-ink-muted hover:text-status-red">&times;</button>}
            </span>
          ))}
          {isAdmin && (
            <div className="flex gap-1">
              <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Add tag..." className="!py-1 !text-[13px] !px-2 !w-28" onKeyDown={(e) => e.key === "Enter" && handleAddTag()} />
              <Button size="sm" onClick={handleAddTag} disabled={!newTag.trim()}>Add</Button>
            </div>
          )}
        </div>
      </Card>

      {/* Tab navigation */}
      <div className="flex gap-1 border-b border-card-border">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 px-4 py-2.5 text-[14px] font-medium transition ${tab === t.id ? "border-b-2 border-accent text-accent" : "text-ink-muted hover:text-ink"}`}>
            <t.icon className="h-4 w-4" />{t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "details" && (
        <Card>
          <h3 className="text-item-title font-serif mb-4">Client Information</h3>
          <dl className="divide-y divide-card-border">
            {[
              ["Record", formatRecordNo(client.seq)],
              ["Name", client.name],
              ["Phone", formatPhone(client.phoneNormalized)],
              ["Source", client.source === "Direct" ? "Company Direct" : "Broker"],
              ["Owner", owner?.name || "Unknown"],
              ["Registered on", formatDateTime(client.createdAt)],
              ["Visit date/time", formatDateTime(client.visitDateTime)],
              ["Property / Project", client.property || "-"],
              ["Notes", client.notes || "-"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-4 py-3 text-[15px]">
                <dt className="text-ink-muted">{k}</dt>
                <dd className="col-span-2 break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}

      {tab === "history" && (
        <Card>
          <h3 className="text-item-title font-serif mb-4">History</h3>
          {(client.history || []).length === 0 ? (
            <p className="text-[14px] text-ink-muted">No history yet.</p>
          ) : (
            <ul className="space-y-3">
              {[...(client.history || [])].reverse().map((h, i) => (
                <li key={i} className="rounded-item border border-card-border p-3 text-[15px]">
                  <p className="font-medium">{h.type === "transfer" ? "Ownership transferred" : h.type === "edit" ? "Record edited" : h.type === "status_change" ? "Status changed" : h.type === "pipeline_stage" ? "Pipeline stage changed" : h.type === "follow_up" ? "Follow-up set" : h.type}</p>
                  <p className="text-meta text-ink-muted">{h.reason}</p>
                  <p className="mt-1 text-meta">{formatDateTime(h.at)}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "interactions" && (
        <Card>
          <h3 className="text-item-title font-serif mb-4">Add Interaction</h3>
          <div className="flex gap-3 mb-4">
            <Select value={interactionType} onChange={(e) => setInteractionType(e.target.value)} options={Object.entries(INTERACTION_TYPE_LABEL).map(([k, v]) => ({ value: k, label: v }))} className="!w-40" />
            <Input value={interactionText} onChange={(e) => setInteractionText(e.target.value)} placeholder="Type a note..." className="!flex-1" onKeyDown={(e) => e.key === "Enter" && handleAddInteraction()} />
            <Button onClick={handleAddInteraction} disabled={!interactionText.trim()}>Add</Button>
          </div>
          <h4 className="text-item-title font-serif mb-3">Interaction Log</h4>
          {(client.interactions || []).length === 0 ? (
            <p className="text-[14px] text-ink-muted">No interactions yet.</p>
          ) : (
            <ul className="space-y-2">
              {[...(client.interactions || [])].reverse().map((int) => (
                <li key={int.id} className="flex gap-3 rounded-item border border-card-border p-3">
                  <Badge tone="blue">{INTERACTION_TYPE_LABEL[int.type] || int.type}</Badge>
                  <div className="flex-1"><p className="text-[14px]">{int.text}</p><p className="text-[12px] text-ink-muted">{formatDateTime(int.at)}</p></div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "actions" && (
        <Card>
          <h3 className="text-item-title font-serif mb-4">{isAdmin ? "Admin Actions" : "Actions"}</h3>
          {!isAdmin && <p className="text-ink-muted text-[14px] mb-4">Contact your admin for status or stage changes.</p>}
          {isAdmin && (
            <div className="grid gap-gridgap sm:grid-cols-2">
              <div>
                <p className="text-[14px] font-medium mb-2">Change Status</p>
                {allStatuses.length > 0 ? (
                  <div className="space-y-2">
                    <Select value={statusTarget} onChange={(e) => setStatusTarget(e.target.value)} options={[{ value: "", label: "Select new status" }, ...allStatuses]} />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={doStatusChange} disabled={!statusTarget}>Update</Button>
                    </div>
                  </div>
                ) : <p className="text-[13px] text-ink-muted">No other statuses available.</p>}
              </div>
              <div>
                <p className="text-[14px] font-medium mb-2">Advance Pipeline Stage</p>
                {nextStages.length > 0 ? (
                  <div className="space-y-2">
                    <Select value={stageTarget} onChange={(e) => setStageTarget(e.target.value)} options={[{ value: "", label: "Select next stage" }, ...nextStages]} />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={doPipelineChange} disabled={!stageTarget}>Advance</Button>
                    </div>
                  </div>
                ) : <p className="text-[13px] text-ink-muted">Client is at the final stage.</p>}
              </div>
              <div className="sm:col-span-2">
                <p className="text-[14px] font-medium mb-2">Set Follow-up Date</p>
                <div className="flex gap-3">
                  <Input label="Date" type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
                  <Input label="Reason (optional)" value={followUpReason} onChange={(e) => setFollowUpReason(e.target.value)} />
                  <Button size="sm" onClick={doFollowUp} disabled={!followUpDate}>Save</Button>
                </div>
              </div>
              {actionError && <p className="sm:col-span-2 text-meta text-status-red">{actionError}</p>}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
