"use client";
/** admin/kyc/page.jsx - KYC verification queue for admin. Rich document cards for verification. */
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ShieldCheck, CheckCircle, XCircle, Hash, MapPin, Landmark, Phone } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import { KYC_STATUS_LABEL, KYC_STATUS_TONE, KYC_STATUS } from "@/config/constants";
import { updateBrokerKyc } from "@/store/thunks";
import toast from "react-hot-toast";

export default function KycPage() {
  const dispatch = useDispatch();
  const users = useSelector((s) => s.users.items.filter((u) => u.role !== "admin"));
  const [actioning, setActioning] = useState(null); // { user, status }
  const [reason, setReason] = useState("");
  const [expandedUser, setExpandedUser] = useState(null);

  const getKycStatus = (u) => u.kycStatus || KYC_STATUS.PENDING;
  const pending = users.filter((u) => getKycStatus(u) === KYC_STATUS.PENDING);
  const verified = users.filter((u) => getKycStatus(u) === KYC_STATUS.VERIFIED);
  const rejected = users.filter((u) => getKycStatus(u) === KYC_STATUS.REJECTED);

  const openAction = (user, status) => { setActioning({ user, status }); setReason(""); };

  const submitAction = async () => {
    if (!actioning || !reason.trim()) return;
    try {
      await dispatch(updateBrokerKyc({ userId: actioning.user.id, status: actioning.status, reason: reason.trim() })).unwrap();
      toast.success(`KYC ${KYC_STATUS_LABEL[actioning.status]} — ${actioning.user.name}`);
      setActioning(null); setReason("");
    } catch { /* handled */ }
  };

  const docFields = [
    { label: "RERA No", value: (u) => u.reraNo, icon: Hash },
    { label: "PAN", value: (u) => u.pan, icon: Hash },
    { label: "Address", value: (u) => u.address, icon: MapPin },
    { label: "Bank Details", value: (u) => u.bankDetails, icon: Landmark },
  ];

  const renderDocList = (u) => (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {docFields.map(({ label, value, icon: Icon }) => {
        const val = value(u);
        if (!val) return null;
        return (
          <div key={label} className="flex items-start gap-2 rounded-lg border border-card-border bg-page px-3 py-2">
            <Icon className="h-4 w-4 mt-0.5 shrink-0 text-ink-muted" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">{label}</p>
              <p className="text-[13px] text-ink break-all">{val}</p>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderUserCard = (u, showActions = true) => (
    <div key={u.id} className="rounded-item border border-card-border bg-page">
      <div className="flex items-start justify-between px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-[15px] font-medium">{u.name}</p>
            <Badge tone={KYC_STATUS_TONE[getKycStatus(u)]}>{KYC_STATUS_LABEL[getKycStatus(u)]}</Badge>
          </div>
          <p className="text-[13px] text-ink-muted mt-0.5">{u.loginId} {u.companyName && `· ${u.companyName}`} {u.phone && `· ${u.phone}`}</p>
          {u.kycSubmittedAt && <p className="text-[12px] text-ink-muted">Submitted: {new Date(u.kycSubmittedAt).toLocaleString("en-IN")}</p>}
          {u.kycVerifiedAt && <p className="text-[12px] text-status-green">Verified: {new Date(u.kycVerifiedAt).toLocaleString("en-IN")}</p>}
          {u.kycRejectionReason && <p className="text-[13px] text-status-red mt-0.5">Reason: {u.kycRejectionReason}</p>}
        </div>
        <div className="flex items-center gap-2 ml-3 shrink-0">
          <Button size="sm" variant="secondary" onClick={() => setExpandedUser(expandedUser === u.id ? null : u.id)}>
            {expandedUser === u.id ? "Hide Docs" : "View Docs"}
          </Button>
          {showActions && getKycStatus(u) === KYC_STATUS.PENDING && (
            <>
              <Button size="sm" variant="primary" icon={CheckCircle} onClick={() => openAction(u, KYC_STATUS.VERIFIED)}>Verify</Button>
              <Button size="sm" variant="danger" icon={XCircle} onClick={() => openAction(u, KYC_STATUS.REJECTED)}>Reject</Button>
            </>
          )}
          {showActions && getKycStatus(u) === KYC_STATUS.REJECTED && (
            <Button size="sm" variant="primary" icon={ShieldCheck} onClick={() => openAction(u, KYC_STATUS.VERIFIED)}>Re-verify</Button>
          )}
        </div>
      </div>
      {expandedUser === u.id && renderDocList(u)}
    </div>
  );

  return (
    <div>
      <PageHeader title="KYC Queue" subtitle="Verify broker and agent identities." />

      <div className="grid gap-gridgap sm:grid-cols-3 mb-6">
        <Card accent="amber"><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Pending</p><p className="text-[28px] font-bold text-status-amber mt-1">{pending.length}</p></Card>
        <Card accent="green"><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Verified</p><p className="text-[28px] font-bold text-status-green mt-1">{verified.length}</p></Card>
        <Card accent="red"><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Rejected</p><p className="text-[28px] font-bold text-status-red mt-1">{rejected.length}</p></Card>
      </div>

      {pending.length > 0 && (
        <Card className="mb-6">
          <h3 className="text-item-title font-serif mb-4 flex items-center gap-2"><Badge tone="amber">Pending Review</Badge> <span className="text-[13px] text-ink-muted font-normal">Click "View Docs" to see submitted documents</span></h3>
          <div className="space-y-2">{pending.map((u) => renderUserCard(u))}</div>
        </Card>
      )}

      {rejected.length > 0 && (
        <Card className="mb-6">
          <h3 className="text-item-title font-serif mb-4">Rejected — click Re-verify to approve after review</h3>
          <div className="space-y-2">{rejected.map((u) => renderUserCard(u))}</div>
        </Card>
      )}

      <Card>
        <h3 className="text-item-title font-serif mb-4">Verified</h3>
        {verified.length === 0 ? (
          <p className="text-[14px] text-ink-muted py-4 text-center">No verified users yet.</p>
        ) : (
          <div className="space-y-2">{verified.map((u) => renderUserCard(u, false))}</div>
        )}
      </Card>

      {actioning && (
        <Modal open onClose={() => setActioning(null)} title={`KYC: ${KYC_STATUS_LABEL[actioning.status]}`}>
          <div className="space-y-4">
            <div className="rounded-lg border border-card-border bg-page p-3">
              <p className="text-[14px] font-medium">{actioning.user.name}</p>
              <p className="text-[13px] text-ink-muted">{actioning.user.loginId} · {actioning.user.companyName} · {actioning.user.phone}</p>
            </div>
            <p className="text-[14px] text-ink-muted">Review the broker's documents before confirming. Reason will be recorded in audit log.</p>
            <Textarea label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={actioning.status === KYC_STATUS.VERIFIED ? "Any notes for verification..." : "Reason for rejection (required)"} />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setActioning(null)}>Cancel</Button>
              <Button onClick={submitAction} disabled={!reason.trim()}>Confirm {KYC_STATUS_LABEL[actioning.status]}</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
