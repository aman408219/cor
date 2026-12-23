"use client";
/** RenewalRequests.jsx - Admin view of renewal requests with approve/reject. */
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { selectRenewalRequests, selectUsersById } from "@/store/selectors";
import { approveRenewal, rejectRenewal } from "@/store/thunks";
import { EXPIRY_STATUS } from "@/config/constants";
import { Clock, CheckCircle, XCircle } from "lucide-react";

export default function RenewalRequestsPage() {
  const dispatch = useDispatch();
  const requests = useSelector(selectRenewalRequests);
  const byId = useSelector(selectUsersById);
  const [rejecting, setRejecting] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const handleApprove = async (id) => { await dispatch(approveRenewal({ clientId: id })); };
  const handleReject = async () => { if (!rejectReason.trim()) return; await dispatch(rejectRenewal({ clientId: rejecting, reason: rejectReason })); setRejecting(null); setRejectReason(""); };

  return (
    <div>
      <PageHeader title="Renewal Requests" subtitle="Ownership renewal requests from brokers." />
      {requests.length === 0 ? (
        <Card><p className="py-8 text-center text-[15px] text-ink-muted">No pending renewal requests.</p></Card>
      ) : (
        <div className="space-y-gridgap">
          {requests.map((c) => (
            <Card key={c.id}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-[15px] font-semibold">{c.name}</h3>
                    <Badge tone="amber">Renewal Requested</Badge>
                    <span className="text-[13px] text-ink-muted">#{String(c.seq).padStart(3, "0")}</span>
                  </div>
                  <p className="text-[13px] text-ink-muted mt-1">Owner: {byId[c.registeredBy]?.name || "Unknown"}</p>
                  {c.renewalReason && <p className="text-[13px] text-ink-muted mt-1 italic">"{c.renewalReason}"</p>}
                  <p className="text-[12px] text-ink-muted mt-2">Requested: {new Date(c.renewalRequestedAt).toLocaleString("en-IN")}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleApprove(c.id)}><CheckCircle className="h-4 w-4" /> Approve</Button>
                  <Button size="sm" variant="danger" onClick={() => setRejecting(c.id)}><XCircle className="h-4 w-4" /> Reject</Button>
                </div>
              </div>
              {rejecting === c.id && (
                <div className="mt-4 border-t border-card-border pt-4">
                  <Textarea label="Reason for rejection" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Optional reason..." />
                  <div className="flex gap-3 mt-3">
                    <Button onClick={handleReject} variant="danger">Confirm Rejection</Button>
                    <Button variant="secondary" onClick={() => { setRejecting(null); setRejectReason(""); }}>Cancel</Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
