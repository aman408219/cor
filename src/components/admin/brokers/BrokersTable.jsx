"use client";
/** BrokersTable.jsx - Brokers and company agents with KYC status, registration count, enable/disable, reset-password, and profile view. */
import { useMemo } from "react";
import { KeyRound, UserX, UserCheck, Eye, ShieldCheck } from "lucide-react";
import Table from "@/components/ui/Table";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatDate } from "@/utils/date";
import { KYC_STATUS_LABEL, KYC_STATUS_TONE } from "@/config/constants";

export default function BrokersTable({ users, clients, onToggle, onReset, onViewProfile, onKycAction }) {
  const ownerCount = useMemo(() => {
    const map = {};
    (clients || []).forEach((c) => { map[c.registeredBy] = (map[c.registeredBy] || 0) + 1; });
    return map;
  }, [clients]);

  const columns = [
    { key: "name", header: "Name", render: (u) => <span className="font-medium">{u.name}</span> },
    { key: "loginId", header: "Login ID" },
    { key: "role", header: "Type", render: (u) => (u.role === "agent" ? "Company agent" : "External broker") },
    { key: "companyName", header: "Company", render: (u) => u.companyName || "-" },
    { key: "phone", header: "Phone", render: (u) => u.phone || "-" },
    {
      key: "kyc", header: "KYC", render: (u) => {
        const status = u.kycStatus || "pending";
        return (
          <div className="flex items-center gap-2">
            <Badge tone={KYC_STATUS_TONE[status] || "grey"}>{KYC_STATUS_LABEL[status] || "Pending"}</Badge>
            {onKycAction && status !== "verified" && (
              <Button variant="ghost" size="sm" icon={ShieldCheck} aria-label={`Verify KYC for ${u.name}`} onClick={() => onKycAction(u, "verified")} />
            )}
          </div>
        );
      },
    },
    {
      key: "registrations", header: "Registrations", render: (u) => (
        <span className="font-medium">{ownerCount[u.id] || 0}</span>
      ),
    },
    { key: "status", header: "Status", render: (u) => <Badge tone={u.status === "active" ? "green" : "red"}>{u.status === "active" ? "Active" : "Disabled"}</Badge> },
    { key: "createdAt", header: "Added", render: (u) => formatDate(u.createdAt) },
    {
      key: "actions", header: "Actions", render: (u) => (
        <div className="flex items-center gap-1">
          <Button variant="secondary" size="sm" icon={Eye} onClick={() => onViewProfile(u)}>Profile</Button>
          <Button variant="ghost" size="sm" icon={u.status === "active" ? UserX : UserCheck} aria-label={u.status === "active" ? `Disable ${u.name}` : `Enable ${u.name}`} onClick={() => onToggle(u)} />
          <Button variant="ghost" size="sm" icon={KeyRound} aria-label={`Reset password for ${u.name}`} onClick={() => onReset(u)} />
          {onKycAction && u.kycStatus === "rejected" && (
            <Button variant="ghost" size="sm" icon={ShieldCheck} aria-label={`Re-verify KYC for ${u.name}`} onClick={() => onKycAction(u, "verified")} />
          )}
        </div>
      ),
    },
  ];
  return <Table columns={columns} rows={users} emptyMessage="No brokers yet." />;
}

