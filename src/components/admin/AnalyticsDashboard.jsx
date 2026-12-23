"use client";
/**
 * AnalyticsDashboard.jsx - Charts and insights: registrations over time, broker leaderboard, dispute analytics.
 * Uses Chart.js loaded from CDN for charts.
 */
import { useMemo } from "react";
import { TrendingUp, Trophy, AlertTriangle, ArrowUpRight } from "lucide-react";
import Card from "@/components/ui/Card";
import StatCard from "@/components/ui/StatCard";

export default function AnalyticsDashboard({ clients, brokers, disputes, auditLogs, disputeAttempts }) {
  const data = useMemo(() => {
    const now = new Date();
    const daysBack = 30;
    const days = [];
    for (let i = daysBack - 1; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
      days.push({ date: d, label: d.toLocaleDateString("en-IN", { month: "short", day: "numeric" }), clients: 0 });
    }
    (clients || []).forEach((c) => {
      const t = new Date(c.createdAt); t.setHours(0, 0, 0, 0);
      const found = days.find((d) => d.date.getTime() === t.getTime());
      if (found) found.clients++;
    });
    const registrationsPerDay = days.map((d) => d.clients);
    const labels = days.map((d) => d.label);

    const brokerStats = (brokers || []).map((b) => {
      const regs = (clients || []).filter((c) => c.registeredBy === b.id);
      const dus = (disputeAttempts || []).filter((a) => a.registeredBy === b.id);
      const dList = (disputes || []).filter((d) => d.createdBy === b.id || d.assignedTo === b.id);
      return { name: b.name, registrations: regs.length, duplicateAttempts: dus.length, disputes: dList.length, winRate: dus.length === 0 ? 100 : Math.round(((regs.length) / (regs.length + dus.length)) * 100) };
    }).sort((a, b) => b.registrations - a.registrations);

    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    const monthDisputes = (disputes || []).filter((d) => { const t = new Date(d.createdAt); return t.getMonth() === thisMonth && t.getFullYear() === thisYear; });
    const totalDisputes = disputes.length;
    const resolvedDisputes = disputes.filter((d) => d.resolution).length;
    const resolutionRate = totalDisputes === 0 ? 0 : Math.round((resolvedDisputes / totalDisputes) * 100);
    const avgResolveTime = 0; // placeholder - would need timestamps

    const sourceBreakdown = (clients || []).reduce((acc, c) => { const s = c.source || "unknown"; acc[s] = (acc[s] || 0) + 1; return acc; }, {});

    const statusBreakdown = (clients || []).reduce((acc, c) => { const s = c.status || "active"; acc[s] = (acc[s] || 0) + 1; return acc; }, {});

    return { labels, registrationsPerDay, brokerStats, totalDisputes, resolvedDisputes, resolutionRate, avgResolveTime, monthDisputes, sourceBreakdown, statusBreakdown, totalClients: clients.length };
  }, [clients, brokers, disputes, auditLogs, disputeAttempts]);

  if (typeof window === "undefined") return null;

  const COLORS = ["#16C784", "#235347", "#8EB698", "#0B2B26", "#EF4444", "#0E9E6E", "#3DDC84"];
  const BAR_COLORS = ["#16C784", "#235347", "#8EB698", "#0B2B26", "#EF4444", "#0E9E6E", "#3DDC84"];

  const renderChart = (id, type, chartData, options = {}) => {
    return (
      <div key={id}>
        <canvas id={id} />
        {typeof window !== "undefined" && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  if (window._chartInstances) { window._chartInstances[id]?.destroy(); }
                  window._chartInstances = window._chartInstances || {};
                  var ctx = document.getElementById('${id}');
                  if (!ctx) return;
                  window._chartInstances[id] = new Chart(ctx, { type: '${type}', data: ${JSON.stringify(chartData)}, options: ${JSON.stringify(options)} });
                })();
              `,
            }}
          />
        )}
      </div>
    );
  };

  return (
    <div className="space-y-gridgap">
      {/* Summary Stats */}
      <div className="grid gap-gridgap sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Clients" value={data.totalClients} caption="All time" icon={TrendingUp} tone="blue" />
        <StatCard label="This Month" value={data.registrationsPerDay.reduce((a, b) => a + b, 0)} caption="Registrations" icon={ArrowUpRight} tone="green" />
        <StatCard label="Disputes" value={data.totalDisputes} caption={`${data.resolutionRate}% resolved`} icon={AlertTriangle} tone={data.resolutionRate > 50 ? "green" : "amber"} />
        <StatCard label="Brokers Active" value={data.brokerStats.filter((b) => b.registrations > 0).length} caption="With registrations" icon={Trophy} tone="blue" />
      </div>

      <div className="grid gap-gridgap lg:grid-cols-3">
        {/* Registration Trend */}
        <Card className="lg:col-span-2">
          <h3 className="text-item-title font-serif mb-4">Registrations (Last 30 Days)</h3>
          <div className="relative h-[300px]">
            <canvas id="registrationsChart" />
          </div>
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  var ctx = document.getElementById('registrationsChart');
                  if (!ctx) return;
                  if (window._chartInstances) { window._chartInstances.registrationsChart?.destroy(); }
                  window._chartInstances = window._chartInstances || {};
                  window._chartInstances.registrationsChart = new Chart(ctx, {
                    type: 'line',
                    data: {
                      labels: ${JSON.stringify(data.labels.filter((_, i) => i % 3 === 0))},
                      datasets: [{
                        label: 'Registrations',
                        data: ${JSON.stringify(data.registrationsPerDay.filter((_, i) => i % 3 === 0))},
                        borderColor: '#16C784',
                        backgroundColor: 'rgba(22,199,132,0.15)',
                        fill: true,
                        tension: 0.4,
                        pointRadius: 3,
                        pointBackgroundColor: '#16C784',
                      }]
                    },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { maxTicksLimit: 10, font: { size: 11 } }, grid: { display: false } }, y: { ticks: { stepSize: 1, font: { size: 11 } }, beginAtZero: true } } }
                  });
                })();
              `,
            }}
          />
        </Card>

        {/* Source Breakdown */}
        <Card>
          <h3 className="text-item-title font-serif mb-4">Lead Sources</h3>
          <div className="relative h-[300px] flex items-center justify-center">
            <canvas id="sourceChart" />
          </div>
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  var ctx = document.getElementById('sourceChart');
                  if (!ctx) return;
                  if (window._chartInstances) { window._chartInstances.sourceChart?.destroy(); }
                  window._chartInstances = window._chartInstances || {};
                  var labels = Object.keys(${JSON.stringify(data.sourceBreakdown)});
                  var values = Object.values(${JSON.stringify(data.sourceBreakdown)});
                  var colors = ['#16C784','#235347','#8EB698','#0B2B26','#0E9E6E'];
                  window._chartInstances.sourceChart = new Chart(ctx, {
                    type: 'doughnut',
                    data: { labels: labels, datasets: [{ data: values, backgroundColor: colors.slice(0, values.length), borderWidth: 2, borderColor: '#FEFCF6' }] },
                    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, font: { size: 12 } } } } }
                  });
                })();
              `,
            }}
          />
        </Card>
      </div>

      <div className="grid gap-gridgap lg:grid-cols-2">
        {/* Broker Leaderboard */}
        <Card>
          <h3 className="text-item-title font-serif mb-4 flex items-center gap-2">Broker Leaderboard</h3>
          {data.brokerStats.length === 0 ? (
            <p className="text-[14px] text-ink-muted py-4 text-center">No broker data yet.</p>
          ) : (
            <div className="space-y-2">
              {data.brokerStats.slice(0, 10).map((b, i) => (
                <div key={i} className="flex items-center gap-3 rounded-item border border-card-border bg-page px-4 py-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/10 text-[12px] font-bold text-gold">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium truncate">{b.name}</p>
                    <p className="text-[12px] text-ink-muted">{b.registrations} registrations · {b.winRate}% win rate</p>
                  </div>
                  {i < 3 && <Trophy className="h-4 w-4 shrink-0" style={{ color: i === 0 ? "#16C784" : i === 1 ? "#8EB698" : "#235347" }} />}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Dispute Analytics */}
        <Card>
          <h3 className="text-item-title font-serif mb-4">Dispute Analytics</h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="rounded-item border border-card-border bg-page p-4 text-center">
              <p className="text-[24px] font-bold">{data.totalDisputes}</p>
              <p className="text-[13px] text-ink-muted">Total Disputes</p>
            </div>
            <div className="rounded-item border border-card-border bg-page p-4 text-center">
              <p className="text-[24px] font-bold text-status-green">{data.resolutionRate}%</p>
              <p className="text-[13px] text-ink-muted">Resolution Rate</p>
            </div>
            <div className="rounded-item border border-card-border bg-page p-4 text-center">
              <p className="text-[24px] font-bold">{data.monthDisputes.length}</p>
              <p className="text-[13px] text-ink-muted">This Month</p>
            </div>
            <div className="rounded-item border border-card-border bg-page p-4 text-center">
              <p className="text-[24px] font-bold">{data.totalDisputes - data.resolvedDisputes}</p>
              <p className="text-[13px] text-ink-muted">Pending</p>
            </div>
          </div>
          <h4 className="text-[14px] font-semibold text-ink-muted mb-3">Client Status Breakdown</h4>
          <div className="space-y-2">
            {Object.entries(data.statusBreakdown).map(([status, count]) => {
              const pct = Math.round((count / data.totalClients) * 100) || 0;
              return (
                <div key={status}>
                  <div className="flex justify-between text-[13px] mb-1"><span className="capitalize">{status.replace(/_/g, " ")}</span><span className="text-ink-muted">{count}</span></div>
                  <div className="h-2 rounded-full bg-card-border"><div className="h-2 rounded-full bg-gold" style={{ width: `${pct}%` }} /></div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
