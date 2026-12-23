"use client";
/**
 * Sidebar.jsx - Navy sidebar. Shared by the desktop sidebar and the mobile drawer.
 * On desktop it can collapse to an icons-only rail (88px) via the chevron in the header;
 * the mobile drawer always shows full labels. Menu comes from config/navigation.js.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, ChevronsLeft, ChevronsRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import { getNavForRole } from "@/config/navigation";

export function SidebarContent({ onNavigate, collapsed = false, onToggleCollapsed }) {
  const { user, role, homePath, signOut } = useAuth();
  const pathname = usePathname();
  const isActive = (href) => (href === homePath ? pathname === href : pathname.startsWith(href));

  const handleSignOut = async () => {
    onNavigate?.();
    await signOut();
    toast.success("Signed out.");
  };

  const ToggleIcon = collapsed ? ChevronsRight : ChevronsLeft;

  return (
    <div className="relative flex h-full flex-col bg-sidebar/90 text-sidebar-text backdrop-blur-xl">
      {/* Soft glass highlights: a top sheen and a left edge light */}
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" aria-hidden />
      <span className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-white/25 to-transparent" aria-hidden />
      {/* Header: brand + collapse toggle on one row */}
      <div className={`flex items-center justify-between gap-2 border-b border-white/10 pb-5 pt-6 transition-all duration-300 ease-in-out ${collapsed ? "px-3" : "px-6"}`}>
        <div className="min-w-0">
          <div className={`flex items-center justify-center rounded-2xl bg-white ${collapsed ? "h-10 w-10" : "h-12 w-12"}`}>
            <img src="/assets/emperium-logo.png" alt="Emperium" className={`object-contain ${collapsed ? "h-8 w-8" : "h-9 w-9"}`} />
          </div>
        </div>
        {onToggleCollapsed && (
          <button
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand" : "Collapse"}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sidebar-label transition hover:bg-sidebar-active/60 hover:text-white"
          >
            <ToggleIcon className="h-5 w-5" aria-hidden />
          </button>
        )}
      </div>

      <nav className={`sidebar-scroll flex-1 overflow-y-auto overscroll-contain ${collapsed ? "px-2" : "px-4"}`} aria-label="Main">
        {getNavForRole(role).map((section) => (
          <div key={section.section} className="mb-6">
            <p className={`px-3 text-side-label uppercase text-sidebar-label transition-all duration-300 ease-in-out ${collapsed ? "mb-0 h-px overflow-hidden opacity-0" : "mb-2 h-auto"}`}>{section.section}</p>
            <ul className="space-y-1">
              {section.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? label : undefined}
                      className={`flex items-center rounded-item py-3 text-side-item transition-all duration-300 ease-in-out ${
                        collapsed ? "justify-center px-0" : "gap-3 px-3"
                      } ${active ? "bg-sidebar-active text-sidebar-active-text" : "hover:bg-sidebar-active/60"}`}
                    >
                      <Icon className="h-5 w-5 shrink-0" aria-hidden />
                      <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${collapsed ? "max-w-0 opacity-0" : "max-w-[16ch]"}`}>{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className={`transition-all duration-300 ease-in-out ${collapsed ? "flex justify-center py-2" : "mb-3 px-3"}`}>
          {collapsed ? (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-active text-white" title={user?.name} aria-label={user?.name}>
              {user?.name?.[0]?.toUpperCase() || "?"}
            </span>
          ) : (
            <div className="overflow-hidden">
              <p className="truncate text-[15px] font-medium text-white">{user?.name}</p>
              <p className="text-meta capitalize text-sidebar-label">{role}</p>
            </div>
          )}
        </div>
        <button
          onClick={handleSignOut}
          title={collapsed ? "Sign out" : undefined}
          aria-label="Sign out"
          className={`flex w-full items-center rounded-item py-3 text-side-item transition-all duration-300 ease-in-out hover:bg-sidebar-active/60 ${
            collapsed ? "justify-center" : "gap-3 px-3"
          }`}
        >
          <LogOut className="h-5 w-5 shrink-0" aria-hidden />
          <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${collapsed ? "max-w-0 opacity-0" : "max-w-[16ch]"}`}>Sign out</span>
        </button>
      </div>
    </div>
  );
}

/** Desktop sidebar: fixed, hidden below the lg breakpoint (the drawer takes over). */
export default function Sidebar({ collapsed = false, onToggleCollapsed }) {
  return (
    <aside className={`fixed inset-y-0 left-0 z-30 hidden transition-[width] duration-300 ease-in-out lg:block ${collapsed ? "w-sidebar-collapsed" : "w-sidebar"}`}>
      <SidebarContent collapsed={collapsed} onToggleCollapsed={onToggleCollapsed} />
    </aside>
  );
}
