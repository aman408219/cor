/**
 * chartData.js - Turns the live clients list into chart-ready series. Everything is derived
 * from `clients` at call time, so the charts always reflect the current records (never static).
 * Works for both roles: admins pass all clients, brokers pass only their own.
 */
import { PIPELINE_STAGE_ORDER, PIPELINE_STAGE_LABEL } from "@/config/constants";

const DAY = 86_400_000;

/** Line chart: how many clients were registered per day over the last N days. */
export function registrationsByDay(clients, days = 14) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const buckets = Array.from({ length: days }, (_, i) => ({
    time: startOfToday.getTime() - (days - 1 - i) * DAY,
    label: new Date(startOfToday.getTime() - (days - 1 - i) * DAY).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    value: 0,
  }));
  for (const c of clients || []) {
    if (!c.createdAt) continue;
    const t = new Date(c.createdAt);
    t.setHours(0, 0, 0, 0);
    const deltaDays = Math.round((startOfToday.getTime() - t.getTime()) / DAY);
    if (deltaDays < 0 || deltaDays >= days) continue;
    buckets[days - 1 - deltaDays].value += 1;
  }
  return buckets;
}

const STAGE_COLORS = {
  lead: "#8EB698",
  interested: "#16C784",
  site_visit: "#235347",
  offer: "#0E9E6E",
  booked: "#0B2B26",
  sold: "#3DDC84",
};

/** Donut chart: current clients grouped by pipeline stage (lead → sold).
 *  Clients without a stage are counted as "lead" so the donut always totals `clients.length`. */
export function clientsByStage(clients) {
  const effective = (clients || []).map((c) => ({ ...c, _stage: c.pipelineStage || "lead" }));
  return PIPELINE_STAGE_ORDER.map((stage) => ({
    label: PIPELINE_STAGE_LABEL[stage],
    value: effective.filter((c) => c._stage === stage).length,
    color: STAGE_COLORS[stage] || "#94a3b8",
  }));
}
