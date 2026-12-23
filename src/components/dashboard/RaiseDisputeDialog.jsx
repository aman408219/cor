"use client";
/**
 * RaiseDisputeDialog.jsx - Shown to a broker/agent when a registration is blocked because the
 * phone already belongs to someone else. Lets them raise a FORMAL DISPUTE for that client.
 *
 * Prefilled (read-only): client name, phone, current owner.
 * "Claimed by" is fixed to the person trying to register (you) — you're claiming the client.
 * A note field lets you explain why. On submit, admin + the current owner are notified;
 * the dispute then sits in the admin's Disputes list until they act on it.
 */
import { useState } from "react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { UserCircle } from "lucide-react";
import { raiseDispute } from "@/store/thunks";
import { useAuth } from "@/hooks/useAuth";
import { formatPhone } from "@/utils/phone";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Textarea from "@/components/ui/Textarea";

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-card-border py-2 text-[14px]">
      <span className="text-stat-label text-ink-muted">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

export default function RaiseDisputeDialog({ owner, onClose }) {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const [note, setNote] = useState("");

  const submit = async () => {
    await dispatch(raiseDispute({ clientId: owner.clientId, note: note.trim() })).unwrap();
    toast.success("Dispute raised. The admin will review it under Disputes.");
  };

  return (
    <ConfirmDialog open onClose={onClose} onConfirm={submit} title="Create dispute" confirmLabel="Raise dispute"
      message="This client is already registered. Registering is blocked — but you can formally claim it. Admin will decide who owns it." size="md">
      <div className="rounded-item border border-card-border bg-page px-3 py-1">
        <Row label="Client" value={owner.clientName || "—"} />
        <Row label="Phone" value={owner.phone ? formatPhone(owner.phone) : "—"} />
        <Row label="Current owner" value={`${owner.ownerName} (${owner.ownerType})`} />
        <div className="flex items-center gap-2 py-2">
          <UserCircle className="h-5 w-5 text-ink-muted" aria-hidden />
          <span className="text-[14px]"><span className="text-stat-label text-ink-muted">Claimed by:</span> <span className="font-medium">{user?.name ?? "You"}</span></span>
        </div>
      </div>
      <Textarea label="Dispute note (why are you claiming this client?)" value={note} onChange={(e) => setNote(e.target.value)}
        placeholder="e.g. The client visited my office first on 21 Dec. I have the appointment record." />
    </ConfirmDialog>
  );
}
