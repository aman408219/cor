import { redirect } from "next/navigation";

/**
 * My Disputes page has been removed from the broker dashboard.
 * This route now simply forwards to the broker home so old bookmarks / links
 * (e.g. from the Check result) keep working instead of 404-ing.
 */
export default function DashboardDisputesRedirect() {
  redirect("/dashboard");
}
