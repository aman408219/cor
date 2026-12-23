"use client";
/** PageShell.jsx - Sidebar + Topbar + padded content area. Wraps every logged-in page (both areas). */
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import MobileDrawer from "./MobileDrawer";
import Topbar from "./Topbar";
import { ENV } from "@/config/env";

const COLLAPSE_KEY = "sidebar.collapsed";

export default function PageShell({ children }) {
  const [open, setOpen] = useState(false);
  // Start expanded on the first paint (matches SSR), then restore the saved
  // preference on the client so there's no hydration mismatch.
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]); // close the drawer after navigating
  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);

  const toggleCollapsed = () => setCollapsed((c) => {
    const next = !c;
    localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
    return next;
  });

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-item focus:bg-card focus:px-4 focus:py-2">Skip to content</a>
      <Sidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
      <MobileDrawer open={open} onClose={() => setOpen(false)} />
      <div className={`flex min-h-screen flex-col transition-[padding] duration-300 ease-out ${collapsed ? "lg:pl-sidebar-collapsed" : "lg:pl-sidebar"}`}>
        <Topbar onMenu={() => setOpen(true)} />
        <main id="main" key={pathname} className="page-enter flex-1 p-4 sm:p-6 lg:p-page">{children}</main>
        <footer className="flex shrink-0 items-center justify-between border-t border-card-border bg-topbar px-4 py-3 text-meta text-ink-muted sm:px-6 lg:px-page">
          <span>© {new Date().getFullYear()} {ENV.companyName}</span>
          <span>{ENV.appName}</span>
        </footer>
      </div>
    </div>
  );
}
