"use client";
/** admin/page.jsx - Admin overview: hero, 8 stat cards, recent registrations and recent activity. */
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSelector } from "react-redux";
import { Users, UserCog, CopyX, Scale, TrendingDown, Clock, AlertTriangle, CheckCircle } from "lucide-react";
import { selectAdminStats, selectUsersById, selectExpiringClients, selectMyStats } from "@/store/selectors";
import { useAuth } from "@/hooks/useAuth";
import { greeting } from "@/utils/date";
import HeroBanner from "@/components/dashboard/HeroBanner";
import StatCard from "@/components/ui/StatCard";
import Card from "@/components/ui/Card";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { CLIENT_STATUS_LABEL, EXPIRY_STATUS } from "@/config/constants";
import { registrationsByDay, clientsByStage } from "@/utils/chartData";
import LineChart from "@/components/ui/charts/LineChart";
import DonutChart from "@/components/ui/charts/DonutChart";

const RecentRegistrations = dynamic(() => import("@/components/admin/overview/RecentRegistrations"), { loading: () => <ListSkeleton rows={4} /> });

export default function AdminHome() {
  const { user } = useAuth();
  const stats = useSelector(selectAdminStats);
  const clients = useSelector((s) => s.clients.items);
  const byId = useSelector(selectUsersById);
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  // Follow-ups due today
  const followUpsDue = clients.filter((c) => c.nextFollowUp && new Date(c.nextFollowUp) <= new Date() && c.status === "active").length;

  // Expiry stats
  const expiryData = clients.filter((c) => c.expiresAt && c.status !== "dead_lead").map((c) => ({ ...c, _daysLeft: Math.ceil((new Date(c.expiresAt) - Date.now()) / 86_400_000) }));
  const expired = expiryData.filter((c) => c._daysLeft <= 0).length;
  const expiringSoon = expiryData.filter((c) => c._daysLeft > 0 && c._daysLeft <= 5).length;

  // Renewal requests
  const renewalRequests = clients.filter((c) => c.renewalRequested).length;

  return (
    <div className="space-y-gridgap">
      <HeroBanner eyebrow={today} title={`${greeting()},`} name={user.name} subtitle="Every registration, search and override in one place." />

      <div className="grid gap-gridgap sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Clients" value={stats.totalClients} caption="Registered so far" icon={Users} tone="blue" />
        <StatCard label="Active Brokers" value={stats.activeBrokers} caption="Can sign in" icon={UserCog} tone="green" />
        <StatCard label="Duplicate Attempts" value={stats.duplicateAttempts} caption="Blocked registrations" icon={CopyX} tone="amber" />
        <StatCard label="Open Disputes" value={stats.openDisputes} caption="Waiting for a decision" icon={Scale} tone="blue" />
      </div>

      <div className="grid gap-gridgap sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Cold Leads" value={stats.coldLeads} caption="Needs follow-up" icon={TrendingDown} tone="amber" />
        <StatCard label="Follow-ups Due" value={followUpsDue} caption="Today or overdue" icon={Clock} tone={followUpsDue > 0 ? "amber" : "green"} />
        <Link href="/admin/expiry"><StatCard label="Expired" value={expired} caption="Ownership lapsed" icon={AlertTriangle} tone="red" /></Link>
        <Link href="/admin/settings"><StatCard label="Renewal Requests" value={renewalRequests} caption="Awaiting approval" icon={CheckCircle} tone="amber" /></Link>
      </div>

      <div className="grid gap-gridgap lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <div className="mb-4">
            <h2 className="text-section-title">Registrations trend</h2>
            <p className="text-section-sub text-ink-muted">Clients registered, last 14 days.</p>
          </div>
          <LineChart data={registrationsByDay(clients, 14)} color="#16C784" />
        </Card>
        <Card className="lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-section-title">Pipeline breakdown</h2>
            <p className="text-section-sub text-ink-muted">Clients by current stage.</p>
          </div>
          <DonutChart data={clientsByStage(clients)} />
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div><h2 className="text-section-title">Recent registrations</h2><p className="text-section-sub text-ink-muted">Newest first.</p></div>
          <Link href="/admin/clients" className="text-[15px] font-semibold underline">View all</Link>
        </div>
        <RecentRegistrations />
      </Card>
    </div>
  );
}
