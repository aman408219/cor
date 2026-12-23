"use client";
/** dashboard/expiry/page.jsx - Broker view of their own client ownership expiry. */
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Clock, AlertTriangle } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { selectMyClients } from "@/store/selectors";
import { formatDate } from "@/utils/date";
import { CLIENT_STATUS_LABEL, CLIENT_STATUS_TONE, EXPIRY_STATUS } from "@/config/constants";
import { requestRenewal } from "@/store/thunks";
import toast from "react-hot-toast";

export default function DashboardExpiryPage() {
  const { user } = useAuth();
  const myClients = useSelector(selectMyClients);
  const [renewing, setRenewing] = useState(null);

  const myExpiring = myClients.filter((c) => c.expiresAt && c.status !== "dead_lead").map((c) => {
    const daysLeft = Math.ceil((new Date(c.expiresAt) - Date.now()) / 86_400_000);
    return { ...c, _daysLeft: daysLeft, _status: daysLeft <= 0 ? EXPIRY_STATUS.EXPIRED : daysLeft <= 5 ? EXPIRY_STATUS.EXPIRING_SOON : c.renewalRequested ? EXPIRY_STATUS.RENEWAL_REQUESTED : EXPIRY_STATUS.ACTIVE };
  }).sort((a, b) => a._daysLeft - b._daysLeft);

  const expired = myExpiring.filter((c) => c._status === EXPIRY_STATUS.EXPIRED);
  const expiringSoon = myExpiring.filter((c) => c._status === EXPIRY_STATUS.EXPIRING_SOON);
  const active = myExpiring.filter((c) => c._status === EXPIRY_STATUS.ACTIVE);

  const handleRequestRenewal = async (clientId) => {
    try {
      await dispatch(requestRenewal({ clientId, reason: "Renewal request from broker." })).unwrap();
      toast.success("Renewal requested.");
      setRenewing(null);
    } catch { /* handled */ }
  };

  return (
    <div>
      <PageHeader title="My Expiry" subtitle="Track your client ownership expiry." />

      <div className="grid gap-gridgap sm:grid-cols-3 mb-6">
        <Card accent="red"><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Expired</p><p className="text-[28px] font-bold text-status-red mt-1">{expired.length}</p></Card>
        <Card accent="amber"><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Expiring Soon</p><p className="text-[28px] font-bold text-status-amber mt-1">{expiringSoon.length}</p></Card>
        <Card accent="green"><p className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Active</p><p className="text-[28px] font-bold text-status-green mt-1">{active.length}</p></Card>
      </div>

      <Card>
        {myExpiring.length === 0 ? (
          <EmptyState message="No clients with expiry data." icon={Clock} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead><tr className="border-b border-card-border">
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Record</th>
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Name</th>
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Status</th>
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Expires</th>
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted text-right">Action</th>
              </tr></thead>
              <tbody>
                {myExpiring.map((c) => (
                  <tr key={c.id} className="border-b border-card-border/50">
                    <td className="py-3">#{String(c.seq).padStart(3, "0")}</td>
                    <td className="py-3 font-medium">{c.name}</td>
                    <td className="py-3"><Badge tone={CLIENT_STATUS_TONE[c.status] || "green"}>{CLIENT_STATUS_LABEL[c.status] || c.status}</Badge></td>
                    <td className="py-3">
                      <span className={c._daysLeft <= 0 ? "text-status-red font-semibold" : c._daysLeft <= 5 ? "text-status-amber font-semibold" : ""}>
                        {c._daysLeft <= 0 ? "Expired" : `${c._daysLeft} days left`}
                      </span>
                      <p className="text-[12px] text-ink-muted">{formatDate(c.expiresAt)}</p>
                    </td>
                    <td className="py-3 text-right">
                      {c._status === EXPIRY_STATUS.EXPIRED && (
                        <Button size="sm" variant="primary" onClick={() => handleRequestRenewal(c.id)} disabled={renewing === c.id}>Request Renewal</Button>
                      )}
                      {c._status === EXPIRY_STATUS.EXPIRING_SOON && !c.renewalRequested && (
                        <Button size="sm" variant="primary" onClick={() => handleRequestRenewal(c.id)} disabled={renewing === c.id}>Request Renewal</Button>
                      )}
                      {c.renewalRequested && <span className="text-[13px] text-ink-muted">Awaiting admin</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
