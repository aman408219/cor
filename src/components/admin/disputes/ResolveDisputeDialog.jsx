"use client";
/** ResolveDisputeDialog.jsx - Professional dispute resolution: shows the original owner (first registrant +
 *  their date) vs the claimant (who attempted again + their date), then lets admin decide with a reason. */
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { UserCheck, User, Clock, Gavel, ArrowLeftRight } from "lucide-react";
import { resolveDispute } from "@/store/thunks";
import { selectUsersById } from "@/store/selectors";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
import { formatDateTime } from "@/utils/date";

const OUTCOMES = [
  { value: "keep", label: "Keep with current owner", desc: "Client ownership stays with the original registrant. The claim is declined.", tone: "green", icon: UserCheck },
  { value: "transfer", label: "Transfer to claimant", desc: "Client ownership is moved to the claimant's name. Their registrations now own it.", tone: "red", icon: ArrowLeftRight },
];

function Party({ title, subtitle, name, date, icon: Icon, tone }) {
  const toneCls = tone === "green" ? "text-status-green border-status-green/30 bg-status-green/[0.06]" : "text-status-red border-status-red/30 bg-status-red/[0.06]";
  return (
    <div className={`flex flex-1 flex-col rounded-card border p-4 ${toneCls}`}>
      <div className="flex items-center gap-2">
        <span className={`flex h-9 w-9 items-center justify-center rounded-full ${tone === "green" ? "bg-status-green/15" : "bg-status-red/15"}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide opacity-70">{title}</p>
          <p className="text-meta opacity-70">{subtitle}</p>
        </div>
      </div>
      <p className="mt-3 truncate text-[17px] font-semibold">{name || "Unknown"}</p>
      <p className="mt-1 flex items-center gap-1.5 text-meta opacity-80"><Clock className="h-3.5 w-3.5" />{formatDateTime(date)}</p>
    </div>
  );
}

export default function ResolveDisputeDialog({ dispute, onClose }) {
  const dispatch = useDispatch();
  const usersById = useSelector(selectUsersById);
  const clients = useSelector((s) => s.clients.items);

  const [outcome, setOutcome] = useState("keep");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const client = clients.find((c) => c.id === dispute.clientId);
  const claimantUser = usersById[dispute.claimedBy];

  const resolve = async () => {
    if (!reason.trim()) return;
    setBusy(true);
    try {
      await dispatch(resolveDispute({ id: dispute.id, outcome, reason: reason.trim() })).unwrap();
      toast.success(outcome === "transfer" ? `Client transferred to ${dispute.claimedByName}.` : "Ownership kept with current owner.");
      onClose();
    } catch (e) {
      toast.error(e.message || "Could not resolve dispute.");
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Resolve ownership dispute" size="lg">
      <div className="space-y-5">
        {/* Client strip */}
        <div className="flex items-center gap-3 rounded-card border border-card-border bg-page px-4 py-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pill"><Gavel className="h-5 w-5 text-ink-muted" /></span>
          <div>
            <p className="text-[13px] text-ink-muted">Client in dispute</p>
            <p className="text-[16px] font-semibold">{dispute.clientName}</p>
          </div>
          {dispute.note && <p className="ml-auto max-w-[40%] text-right text-[13px] text-ink-muted italic">"{dispute.note}"</p>}
        </div>

        {/* Two parties vs */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <Party title="Current owner" subtitle="Registered the client first" name={dispute.ownerName} date={client?.createdAt} icon={UserCheck} tone="green" />
          <div className="flex items-center justify-center sm:flex-col">
            <span className="rounded-pill border border-card-border bg-card px-3 py-1 text-meta font-semibold text-ink-muted">vs</span>
          </div>
          <Party title="Claimant" subtitle="Attempted to register again" name={dispute.claimedByName} date={dispute.createdAt} icon={User} tone="red" />
        </div>

        {claimantUser && claimantUser.role && (
          <p className="text-meta text-ink-muted">
            Claimed by <b className="text-ink">{dispute.claimedByName}</b> ({claimantUser.role === "agent" ? "Company Agent" : "External Broker"}).
          </p>
        )}

        {/* Outcome choice */}
        <div>
          <p className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-ink-muted">Decision</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {OUTCOMES.map((o) => {
              const active = outcome === o.value;
              const Icon = o.icon;
              const boxCls = active
                ? o.tone === "green" ? "border-status-green bg-status-green/[0.06]" : "border-status-red bg-status-red/[0.06]"
                : "border-card-border bg-card hover:bg-page";
              return (
                <button key={o.value} onClick={() => setOutcome(o.value)}
                  className={`rounded-card border p-3.5 text-left transition-all duration-200 ${boxCls}`}>
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 ${active ? (o.tone === "green" ? "text-status-green" : "text-status-red") : "text-ink-muted"}`} />
                    <span className="text-[15px] font-semibold">{o.label}</span>
                  </div>
                  <p className="mt-1.5 text-[13px] text-ink-muted">{o.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Reason */}
        <Textarea label="Reason (required)" value={reason} onChange={(e) => setReason(e.target.value)}
          placeholder="Why is this decision being made? Saved in the audit log." rows={3} />

        <div className="flex justify-end gap-3 border-t border-card-border pt-4">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant={outcome === "transfer" ? "danger" : "primary"} icon={Gavel} loading={busy} disabled={!reason.trim()} onClick={resolve}>
            {outcome === "transfer" ? "Transfer client" : "Keep ownership"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
