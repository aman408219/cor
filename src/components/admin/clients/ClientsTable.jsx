"use client";
/** ClientsTable.jsx - All clients (admin only). Each row has an expand chevron revealing the client's
 *  full detail panel; the name links to the profile page. Edit/Transfer open modals. */
import Link from "next/link";
import { Pencil, ArrowLeftRight, RefreshCw, Trash2, MapPin, FileText, StickyNote, Tag, Clock, Mail, Building2, Users } from "lucide-react";
import Table from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatRecordNo } from "@/utils/id";
import { formatPhone } from "@/utils/phone";
import { formatDateTime, formatDate } from "@/utils/date";
import { GHL_SYNC_STATUS_LABEL, GHL_SYNC_STATUS_TONE, PIPELINE_STAGE_LABEL, INTERACTION_TYPE_LABEL } from "@/config/constants";

function DetailItem({ label, value, icon: Icon, empty = "—" }) {
  const blank = value == null || value === "" || (Array.isArray(value) && value.length === 0);
  return (
    <div className="min-w-0">
      <p className="mb-1 flex items-center gap-1.5 text-meta font-semibold uppercase tracking-wide text-ink-muted">
        {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />}{label}
      </p>
      <p className="break-words text-[15px] text-ink">{blank ? <span className="text-ink-muted">{empty}</span> : value}</p>
    </div>
  );
}

function ClientDetails({ c, projects }) {
  const projectName = projects?.find((p) => p.id === c.projectId)?.name;
  const detailRows = [
    { label: "Property / Project", value: projectName || c.property || "", icon: Building2 },
    { label: "Alternate phone", value: c.alternatePhone ? formatPhone(c.alternatePhone) : "", icon: Users },
    { label: "City", value: c.city || "", icon: MapPin },
    { label: "Budget range", value: c.budgetRange || "", empty: "Not set" },
    { label: "Property type", value: c.propertyType || "", empty: "Not set" },
    { label: "Lead source", value: c.leadSource || "", empty: "Not set" },
    { label: "Email", value: c.email || "", empty: "Not provided", icon: Mail },
    { label: "Visit date / time", value: c.visitDateTime ? formatDateTime(c.visitDateTime) : "", empty: "No visit recorded" },
    { label: "Next follow-up", value: c.nextFollowUp ? formatDate(c.nextFollowUp) : "", empty: "None scheduled", icon: Clock },
    { label: "Pipeline stage", value: PIPELINE_STAGE_LABEL[c.pipelineStage] || c.pipelineStage || "" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {detailRows.map((d) => <DetailItem key={d.label} {...d} />)}
      </div>

      {c.notes && (
        <div>
          <p className="mb-1 flex items-center gap-1.5 text-meta font-semibold uppercase tracking-wide text-ink-muted"><StickyNote className="h-3.5 w-3.5" aria-hidden />Notes</p>
          <p className="whitespace-pre-wrap rounded-item border border-card-border bg-card px-3 py-2 text-[15px] text-ink">{c.notes}</p>
        </div>
      )}

      {(c.tags?.length || c.interactions?.length || c.documents?.length) && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {c.tags?.length ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-ink-muted" aria-hidden />
              {c.tags.map((t) => (
                <span key={t} className="rounded-pill border border-pill-border bg-pill px-2.5 py-0.5 text-meta text-ink">{t}</span>
              ))}
            </div>
          ) : null}
          {c.interactions?.length ? <span className="text-meta text-ink-muted"><b>{c.interactions.length}</b> interaction{c.interactions.length > 1 ? "s" : ""}</span> : null}
          {c.documents?.length ? <span className="text-meta text-ink-muted"><FileText className="mr-1 inline h-3.5 w-3.5" aria-hidden /><b>{c.documents.length}</b> document{c.documents.length > 1 ? "s" : ""}</span> : null}
        </div>
      )}

      {c.interactions?.length ? (
        <div>
          <p className="mb-2 text-meta font-semibold uppercase tracking-wide text-ink-muted">Recent interactions</p>
          <ul className="space-y-1.5">
            {[...c.interactions].reverse().slice(0, 3).map((int) => (
              <li key={int.id} className="flex items-start gap-2 text-[14px]">
                <Badge tone="blue">{INTERACTION_TYPE_LABEL[int.type] || int.type}</Badge>
                <span className="text-ink-muted flex-1 break-words">{int.text}</span>
                <span className="shrink-0 text-meta text-ink-muted">{formatDateTime(int.at)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex items-center justify-between border-t border-dashed border-card-border pt-3">
        <span className="text-meta text-ink-muted">
          Last interaction: {c.interactions?.length ? formatDate([...c.interactions].reverse()[0].at) : "None yet"}
        </span>
        <Link href={`/admin/clients/${c.id}`} className="text-[14px] font-semibold text-accent hover:underline">Open full profile →</Link>
      </div>
    </div>
  );
}

export default function ClientsTable({ rows, onEdit, onTransfer, onDelete, onRetryGhl, retryingId, projects }) {
  const columns = [
    { key: "seq", header: "Record", render: (c) => <Badge variant="id">{formatRecordNo(c.seq)}</Badge> },
    { key: "name", header: "Client", render: (c) => (
      <Link href={`/admin/clients/${c.id}`} className="font-medium hover:underline">{c.name}</Link>
    )},
    { key: "phone", header: "Phone", render: (c) => formatPhone(c.phoneNormalized) },
    { key: "owner", header: "Owner", render: (c) => c.ownerName },
    { key: "source", header: "Source", render: (c) => (c.source === "Direct" ? "Company Direct" : "Broker") },
    { key: "status", header: "Status", render: (c) => (
      <Badge tone={c.status === "active" ? "green" : c.status === "converted" ? "blue" : c.status === "cold_lead" ? "amber" : c.status === "inactive" ? "orange" : "red"}>
        {(c.status || "active").replace("_", " ")}
      </Badge>
    )},
    { key: "ghlSync", header: "GHL Sync", render: (c) => (
      <div className="flex items-center gap-2">
        <Badge tone={GHL_SYNC_STATUS_TONE[c.ghlSyncStatus] || "grey"}>
          {GHL_SYNC_STATUS_LABEL[c.ghlSyncStatus] || "Not Synced"}
        </Badge>
        {c.ghlSyncStatus === "failed" && onRetryGhl && (
          <Button variant="ghost" size="sm" icon={RefreshCw} onClick={() => onRetryGhl(c)} loading={retryingId === c.id} />
        )}
      </div>
    )},
    { key: "createdAt", header: "Registered on", render: (c) => formatDateTime(c.createdAt) },
    {
      key: "actions", header: "Actions", render: (c) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" icon={Pencil} aria-label={`Edit ${c.name}`} onClick={() => onEdit(c.id)} />
          <Button variant="ghost" size="sm" icon={ArrowLeftRight} aria-label={`Transfer ${c.name}`} onClick={() => onTransfer(c.id)} />
          <Button variant="ghost" size="sm" icon={Trash2} aria-label={`Delete ${c.name}`} onClick={() => onDelete(c.id)} className="!text-status-red hover:!bg-status-red/10" />
        </div>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      rows={rows}
      emptyMessage="No clients match these filters."
      expandable
      renderExpanded={(c) => <ClientDetails c={c} projects={projects} />}
    />
  );
}
