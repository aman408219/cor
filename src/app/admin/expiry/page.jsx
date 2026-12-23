"use client";
/** admin/expiry/page.jsx - Ownership expiry overview + renewal requests. */
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { selectRenewalRequests, selectUsersById } from "@/store/selectors";
import { selectCurrentUser, selectClients } from "@/store/selectors";
import { CLIENT_STATUS_LABEL, EXPIRY_STATUS } from "@/config/constants";
import { Clock, AlertTriangle, CheckCircle } from "lucide-react";

export default function ExpiryPage() {
  const dispatch = useDispatch();
  const clients = useSelector(selectClients);
  const byId = useSelector(selectUsersById);
  const [tab, setTab] = useState("expiring");

  const expiring = clients.filter((c) => c.expiresAt && c.status !== "dead_lead").map((c) => {
    const daysLeft = Math.ceil((new Date(c.expiresAt) - Date.now()) / 86_400_000);
    return { ...c, _daysLeft: daysLeft, _status: daysLeft <= 0 ? EXPIRY_STATUS.EXPIRED : daysLeft <= 5 ? EXPIRY_STATUS.EXPIRING_SOON : c.renewalRequested ? EXPIRY_STATUS.RENEWAL_REQUESTED : EXPIRY_STATUS.ACTIVE };
  }).sort((a, b) => a._daysLeft - b._daysLeft);

  const expired = expiring.filter((c) => c._status === EXPIRY_STATUS.EXPIRED);
  const expiringSoon = expiring.filter((c) => c._status === EXPIRY_STATUS.EXPIRING_SOON);

  const renderClientList = (list, emptyMsg) => (
    list.length === 0 ? <p className="py-6 text-center text-[14px] text-ink-muted">{emptyMsg}</p> :
    <div className="space-y-2">{list.map((c) => (
      <div key={c.id} className="flex items-center justify-between rounded-item border border-card-border bg-page px-4 py-3">
        <div>
          <p className="text-[14px] font-medium">{c.name} <span className="text-ink-muted font-normal">#{String(c.seq).padStart(3, "0")}</span></p>
          <p className="text-[12px] text-ink-muted">Owner: {byId[c.registeredBy]?.name || "Unknown"} — {CLIENT_STATUS_LABEL[c.status] || c.status}</p>
        </div>
        <div className="text-right">
          <p className="text-[14px] font-semibold">{c._daysLeft <= 0 ? "Expired" : `${c._daysLeft} days left`}</p>
          <p className="text-[12px] text-ink-muted">Expires: {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString("en-IN") : "—"}</p>
        </div>
      </div>
    ))}</div>
  );

  return (
    <div>
      <PageHeader title="Ownership Expiry" subtitle="Track and manage ownership expiry status." />

      <div className="grid gap-gridgap sm:grid-cols-3 mb-6">
        <Card accent="red"><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Expired</p><p className="text-[28px] font-bold text-status-red mt-1">{expired.length}</p></Card>
        <Card accent="amber"><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Expiring Soon</p><p className="text-[28px] font-bold text-status-amber mt-1">{expiringSoon.length}</p></Card>
        <Card accent="green"><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Active</p><p className="text-[28px] font-bold text-status-green mt-1">{clients.filter((c) => c.expiresAt && Math.ceil((new Date(c.expiresAt) - Date.now()) / 86_400_000) > 5 && !c.renewalRequested && c.status !== "dead_lead").length}</p></Card>
      </div>

      <Card>
        {renderClientList(expiring.slice(0, 50), "No clients with expiry data.")}
      </Card>
    </div>
  );
}
