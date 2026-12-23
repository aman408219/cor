"use client";
/** RegistrationCertificate.jsx - Printable proof card for a client registration. */
import { useState } from "react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { formatRecordNo } from "@/utils/id";
import { CLIENT_STATUS_LABEL, PIPELINE_STAGE_LABEL } from "@/config/constants";
import { Download, Printer } from "lucide-react";

export default function RegistrationCertificate({ client, registeredBy, onBack }) {
  const recordNo = formatRecordNo(client.seq);
  const regDate = new Date(client.createdAt).toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const expiryDate = client.expiresAt ? new Date(client.expiresAt).toLocaleDateString("en-IN") : "—";

  const handlePrint = () => window.print();

  const handleDownload = () => {
    // Generate a simple text-based certificate
    const text = [
      "═══════════════════════════════════════",
      "       CLIENT REGISTRATION CERTIFICATE      ",
      "═══════════════════════════════════════",
      `Record No:     ${recordNo}`,
      `Client Name:    ${client.name}`,
      `Phone:          +91 ${client.phoneNormalized.replace(/(\d{5})(\d{5})/, "$1 $2")}`,
      `Email:          ${client.email || "—"}`,
      `Property:       ${client.property || "—"}`,
      `Status:         ${CLIENT_STATUS_LABEL[client.status] || client.status}`,
      `Stage:          ${PIPELINE_STAGE_LABEL[client.pipelineStage] || client.pipelineStage}`,
      `Registered By:  ${registeredBy}`,
      `Registration:   ${regDate}`,
      `Valid Until:    ${expiryDate}`,
      `Notes:          ${client.notes || "—"}`,
      "═══════════════════════════════════════",
      `  Verify at: ${typeof window !== "undefined" ? window.location.origin : ""}/admin/clients/${client.id}`,
      "═══════════════════════════════════════",
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificate-${recordNo.replace("#", "")}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader title="Registration Certificate" subtitle={`Proof of registration for ${client.name}`} />

      <div id="certificate-print-area" className="mx-auto max-w-2xl">
        <Card className="!p-0 overflow-hidden">
          <div className="border-b-2 border-dashed border-card-border p-6 text-center" style={{ background: `linear-gradient(135deg, var(--color-page) 0%, var(--color-card) 100%)` }}>
            <h2 className="text-section-title font-bold tracking-wide" style={{ color: "var(--color-accent)" }}>CLIENT REGISTRATION CERTIFICATE</h2>
            <p className="text-section-sub text-ink-muted mt-1">Official registration proof</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Record Number</p><p className="text-[18px] font-bold font-mono mt-1" style={{ color: "var(--color-accent)" }}>{recordNo}</p></div>
              <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Registration Date</p><p className="text-[14px] font-medium mt-1">{regDate}</p></div>
            </div>
            <div className="border-t border-card-border pt-4 space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Client Name</p><p className="text-[15px] font-medium mt-1">{client.name}</p></div>
                <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Phone</p><p className="text-[15px] font-medium mt-1">+91 {client.phoneNormalized.replace(/(\d{5})(\d{5})/, "$1 $2")}</p></div>
              </div>
              {client.email && <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Email</p><p className="text-[14px] font-medium mt-1">{client.email}</p></div>}
              {client.property && <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Property / Project</p><p className="text-[14px] font-medium mt-1">{client.property}</p></div>}
              <div className="grid grid-cols-3 gap-4">
                <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Status</p><p className="text-[14px] font-medium mt-1">{CLIENT_STATUS_LABEL[client.status] || client.status}</p></div>
                <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Stage</p><p className="text-[14px] font-medium mt-1">{PIPELINE_STAGE_LABEL[client.pipelineStage] || client.pipelineStage}</p></div>
                <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Valid Until</p><p className="text-[14px] font-medium mt-1">{expiryDate}</p></div>
              </div>
              {client.notes && <div><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Notes</p><p className="text-[14px] font-medium mt-1">{client.notes}</p></div>}
            </div>
            <div className="border-t border-card-border pt-4 flex items-center justify-between">
              <p className="text-[12px] text-ink-muted">Registered by: <strong>{registeredBy}</strong></p>
              <span className="inline-flex rounded-pill border border-card-border bg-page px-3 py-1 text-[11px] font-mono text-ink-muted">
                VERIFIED
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 flex gap-3">
        <Button icon={Download} onClick={handleDownload}>Download Certificate</Button>
        <Button icon={Printer} variant="secondary" onClick={handlePrint}>Print</Button>
        {onBack && <Button variant="secondary" onClick={onBack}>Back</Button>}
      </div>
    </div>
  );
}
