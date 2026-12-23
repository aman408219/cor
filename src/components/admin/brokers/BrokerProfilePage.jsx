"use client";
/** BrokerProfilePage.jsx - Full profile view for a broker/agent. */
import { useMemo } from "react";
import { ArrowLeft, Phone, Building2, CreditCard, Shield, UserCheck, Briefcase } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { useAuth } from "@/hooks/useAuth";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import StatCard from "@/components/ui/StatCard";
import EmptyState from "@/components/ui/EmptyState";
import { formatDateTime } from "@/utils/date";
import { formatRecordNo } from "@/utils/id";
import { formatPhone } from "@/utils/phone";
import { formatAuditMessage } from "@/utils/auditMessage";
import { CLIENT_STATUS_LABEL, CLIENT_STATUS_TONE, KYC_STATUS, KYC_STATUS_LABEL, KYC_STATUS_TONE } from "@/config/constants";

const INFO_ROWS = [
  { key: "name", label: "Full Name", icon: null },
  { key: "loginId", label: "Login ID", icon: null },
  { key: "phone", label: "Phone", icon: Phone },
  { key: "role", label: "Role", icon: null },
  { key: "companyName", label: "Company", icon: Building2 },
  { key: "reraNo", label: "RERA No", icon: null },
  { key: "pan", label: "PAN", icon: null },
  { key: "address", label: "Address", icon: null },
  { key: "bankDetails", label: "Bank Details", icon: null },
];

export default function BrokerProfilePage({ user, clients, auditLogs, onBack }) {
  const router = useRouter();
  const currentUserId = useAuth().user?.id;

  const myClients = useMemo(() => (clients || []).filter((c) => c.registeredBy === user.id), [clients, user.id]);
  const activeClients = myClients.filter((c) => c.status === "active");
  const coldLeads = myClients.filter((c) => c.status === "cold_lead");
  const duplicateAttempts = (auditLogs || []).filter((a) => a.userId === user.id && a.action === "DUPLICATE_ATTEMPT");
  const recentClients = [...myClients].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);
  const recentActivity = (auditLogs || []).filter((a) => a.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);

  const kycBadge = user.kycStatus ? (
    <Badge tone={KYC_STATUS_TONE[user.kycStatus] || "grey"}>
      {user.kycStatus === "verified" && <UserCheck className="h-3.5 w-3.5" />}
      {KYC_STATUS_LABEL[user.kycStatus] || user.kycStatus}
    </Badge>
  ) : null;

  return (
    <div className="space-y-gridgap">
      <PageHeader
        title={user.name}
        subtitle={`${user.role === "agent" ? "Company Agent" : "External Broker"} ${formatRecordNo(user.seq || 0)}`}
      >
        <Button variant="secondary" icon={ArrowLeft} onClick={onBack || (() => router.back())}>Back</Button>
      </PageHeader>

      {/* Status badges row */}
      <div className="flex flex-wrap gap-2">
        <Badge tone={user.status === "active" ? "green" : "red"}>{user.status === "active" ? "Active" : "Disabled"}</Badge>
        {kycBadge}
        <Badge tone="blue">{user.role === "agent" ? "Company Agent" : "External Broker"}</Badge>
      </div>

      {/* Stats */}
      <div className="grid gap-gridgap sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Registrations" value={myClients.length} caption="Clients registered" icon={Briefcase} tone="blue" />
        <StatCard label="Active Clients" value={activeClients.length} caption="Currently active" icon={Shield} tone="green" />
        <StatCard label="Cold Leads" value={coldLeads.length} caption="Needs follow-up" icon={null} tone="amber" />
        <StatCard label="Duplicate Attempts" value={duplicateAttempts.length} caption="Blocked registrations" icon={null} tone="red" />
      </div>

      {/* Info Card */}
      <Card>
        <h3 className="text-item-title font-serif mb-4">Profile Information</h3>
        <dl className="divide-y divide-card-border">
          {INFO_ROWS.map(({ key, label, icon: Icon }) => {
            const val = user[key];
            if (!val && val !== 0) return null;
            return (
              <div key={key} className="grid grid-cols-3 gap-4 py-3 text-[15px]">
                <dt className="text-ink-muted flex items-center gap-2">
                  {Icon && <Icon className="h-4 w-4" />}{label}
                </dt>
                <dd className="col-span-2 break-words">{val}</dd>
              </div>
            );
          })}
          {user.kycVerifiedAt && (
            <div className="grid grid-cols-3 gap-4 py-3 text-[15px]">
              <dt className="text-ink-muted">KYC Verified On</dt>
              <dd className="col-span-2">{formatDateTime(user.kycVerifiedAt)}</dd>
            </div>
          )}
          {user.kycRejectedAt && (
            <div className="grid grid-cols-3 gap-4 py-3 text-[15px]">
              <dt className="text-ink-muted">KYC Rejected On</dt>
              <dd className="col-span-2">{formatDateTime(user.kycRejectedAt)}</dd>
            </div>
          )}
          {user.kycRejectionReason && (
            <div className="grid grid-cols-3 gap-4 py-3 text-[15px]">
              <dt className="text-ink-muted">Rejection Reason</dt>
              <dd className="col-span-2 text-status-red">{user.kycRejectionReason}</dd>
            </div>
          )}
        </dl>
      </Card>

      {/* Recent Clients */}
      <Card>
        <h3 className="text-item-title font-serif mb-4">Recent Clients</h3>
        {recentClients.length === 0 ? (
          <EmptyState message="No clients registered yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead><tr className="border-b border-card-border">
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Record</th>
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Name</th>
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Property</th>
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Status</th>
                <th className="pb-2 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Date</th>
              </tr></thead>
              <tbody>
                {recentClients.map((c) => (
                  <tr key={c.id} className="border-b border-card-border/50">
                    <td className="py-2.5">{formatRecordNo(c.seq)}</td>
                    <td className="py-2.5 font-medium">{c.name}</td>
                    <td className="py-2.5 text-ink-muted">{c.property || "-"}</td>
                    <td className="py-2.5"><Badge tone={CLIENT_STATUS_TONE[c.status] || "green"}>{CLIENT_STATUS_LABEL[c.status] || c.status}</Badge></td>
                    <td className="py-2.5 text-ink-muted">{formatDateTime(c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Recent Activity */}
      <Card>
        <h3 className="text-item-title font-serif mb-4">Recent Activity</h3>
        {recentActivity.length === 0 ? (
          <EmptyState message="No activity yet." />
        ) : (
          <div className="space-y-2">
            {recentActivity.map((a) => (
              <div key={a.id} className="flex items-start justify-between rounded-item border border-card-border bg-page px-4 py-2.5">
                <div>
                  <p className="text-[14px] font-medium">{a.action.replace(/_/g, " ")}</p>
                  {a.details && <p className="text-[13px] text-ink-muted">{formatAuditMessage(a.action, a.details)}</p>}
                </div>
                <p className="text-[12px] text-ink-muted whitespace-nowrap">{formatDateTime(a.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
