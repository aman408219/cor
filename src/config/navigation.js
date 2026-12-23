/** navigation.js - Sidebar menu per area (MAIN / MANAGEMENT / SYSTEM). */
import {
  LayoutDashboard, Search, FilePlus2, FolderOpen, Users, UserCog,
  CopyX, ScanSearch, Scale, ScrollText, Settings, Bell, BarChart3,
  Kanban, Tag, BellRing, Download, Palette, Keyboard,
  FileText, Building2, Hammer, FileSpreadsheet, ShieldCheck,
  HelpCircle, Clock, MessageSquare,
} from "lucide-react";

const dashboardNav = [
  {
    section: "MAIN",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/dashboard/check", label: "Check Client", icon: Search },
      { href: "/dashboard/register", label: "Register Client", icon: FilePlus2 },
      { href: "/dashboard/my-registrations", label: "My Registrations", icon: FolderOpen },
      { href: "/dashboard/expiry", label: "My Expiry", icon: Clock },
      { href: "/dashboard/profile", label: "My Profile", icon: UserCog },
      { href: "/dashboard/help", label: "Help", icon: HelpCircle },
    ],
  },
];

const adminNav = [
  {
    section: "MAIN",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/clients", label: "Clients", icon: Users },
    ],
  },
  {
    section: "MANAGEMENT",
    items: [
      { href: "/admin/brokers", label: "Brokers", icon: UserCog },
      { href: "/admin/disputes", label: "Disputes", icon: Scale },
      { href: "/admin/attempts", label: "Duplicate Attempts", icon: CopyX },
      { href: "/admin/searches", label: "Search Log", icon: ScanSearch },
      { href: "/admin/kyc", label: "KYC Queue", icon: ShieldCheck },
    ],
  },
  {
    section: "BUSINESS",
    items: [
      { href: "/admin/projects", label: "Projects", icon: Building2 },
      { href: "/admin/pipeline", label: "Pipeline", icon: Kanban },
    ],
  },
  {
    section: "ANALYTICS",
    items: [
      { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    section: "SYSTEM",
    items: [
      { href: "/admin/audit", label: "Audit Log", icon: ScrollText },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];

export const getNavForRole = (role) => (role === "admin" ? adminNav : dashboardNav);

export const homeForRole = (role) => (role === "admin" ? "/admin" : "/dashboard");

export const labelForPath = (role, path) =>
  getNavForRole(role).flatMap((s) => s.items).find((i) => i.href === path)?.label ?? "";
