"use client";
/** ClientResultCard.jsx - Check result when the phone IS registered. Shows only owner name, type and date (reveal rule). */
import { useState } from "react";
import Link from "next/link";
import { UserCheck, AlertTriangle } from "lucide-react";
import Card from "@/components/ui/Card";
import Pill from "@/components/ui/Pill";
import Button from "@/components/ui/Button";
import { formatPhone } from "@/utils/phone";
import { formatDateTime } from "@/utils/date";
import RaiseDisputeDialog from "./RaiseDisputeDialog";

export default function ClientResultCard({ result }) {
  const [showDispute, setShowDispute] = useState(false);
  const rows = [
    ["Owner", result.ownerName],
    ["Owner type", result.ownerType],
    ["Registered on", formatDateTime(result.registeredOn)],
  ];
  return (
    <Card accent={result.isMine ? "green" : "amber"} className="mt-6" aria-live="polite">
      <div className="flex items-start gap-4">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${result.isMine ? "bg-chip-green-bg text-chip-green-icon" : "bg-chip-amber-bg text-chip-amber-icon"}`}>
          {result.isMine ? <UserCheck className="h-5 w-5" aria-hidden /> : <AlertTriangle className="h-5 w-5" aria-hidden />}
        </span>
        <div>
          <h2 className="text-section-title">{result.isMine ? "Your client" : "Already registered"}</h2>
          <p className="text-section-sub text-ink-muted">{formatPhone(result.phone)}</p>
        </div>
      </div>
      <dl className="mt-4 divide-y divide-card-border">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-3 text-[15px]"><dt className="text-ink-muted">{k}</dt><dd className="font-medium">{v}</dd></div>
        ))}
      </dl>
      {result.isMine ? (
        <p className="mt-3 flex flex-wrap items-center gap-3 text-[15px]">
          <Pill>You registered this client</Pill>
          <Link href="/dashboard/my-registrations" className="font-semibold underline">View in My Registrations</Link>
        </p>
      ) : (
        <p className="mt-3 text-[15px] text-amber-700">
          This client belongs to another broker. You can still register them, but a dispute may be raised by the owner.
        </p>
      )}
      {result.clientId && !result.isMine && (
        <div className="mt-4">
          <Button variant="secondary" onClick={() => setShowDispute(true)}>Raise Dispute</Button>
        </div>
      )}
      {showDispute && <RaiseDisputeDialog owner={result} onClose={() => setShowDispute(false)} />}
    </Card>
  );
}
