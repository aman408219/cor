"use client";
/** analytics/page.jsx - Admin analytics dashboard with charts and leaderboard. */
import { useSelector } from "react-redux";
import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";
import { selectClients, selectUsersById, selectDisputesWithDetails, selectAttemptsWithDetails } from "@/store/selectors";
import { ROLES, USER_STATUS } from "@/config/constants";

export default function AnalyticsPage() {
  const clients = useSelector(selectClients);
  const disputes = useSelector(selectDisputesWithDetails);
  const attempts = useSelector(selectAttemptsWithDetails);
  const users = useSelector((s) => s.users.items);
  const brokers = users.filter((u) => u.role === ROLES.BROKER && u.status === USER_STATUS.ACTIVE);

  return <AnalyticsDashboard clients={clients} brokers={brokers} disputes={disputes} auditLogs={[]} disputeAttempts={attempts} />;
}
