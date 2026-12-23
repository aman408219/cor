"use client";
/** GlobalSearch.jsx - Ctrl+K triggered search across clients and brokers. */
import { useState, useEffect, useRef, useCallback } from "react";
import { Search, X, Users, UserCog, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { selectUsersById } from "@/store/selectors";

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const users = useSelector(selectUsersById);
  const inputRef = useRef(null);
  const allClients = useSelector((s) => s.clients.items);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setOpen(true); }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (open) { setQuery(""); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  const q = query.trim().toLowerCase();
  const digits = q.replace(/\D/g, "");

  const matchedClients = q ? allClients.filter((c) => c.name.toLowerCase().includes(q) || (digits && c.phoneNormalized.includes(digits))).slice(0, 8) : [];
  const matchedUsers = q ? Object.values(users).filter((u) => u.name.toLowerCase().includes(q) || u.loginId.toLowerCase().includes(q)).slice(0, 5) : [];

  const navigate = (href) => { setOpen(false); router.push(href); };

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="Global search" className="flex items-center gap-2 rounded-pill border border-card-border bg-card px-3 py-2 text-[14px] text-ink-muted hover:border-card-border/80 transition">
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Search...</span>
        <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-card-border bg-page px-1.5 py-0.5 text-[11px] font-mono text-ink-muted">Ctrl K</kbd>
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/40 pt-[15vh]" onClick={() => setOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xl rounded-section border border-card-border bg-card shadow-card-hover overflow-hidden">
            <div className="flex items-center gap-3 border-b border-card-border px-4">
              <Search className="h-5 w-5 shrink-0 text-ink-muted" />
              <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clients, brokers..." autoFocus className="flex-1 border-0 bg-transparent py-4 text-[16px] text-ink placeholder:text-ink-muted/60 focus:outline-none" />
              <button onClick={() => setOpen(false)} className="rounded p-1 text-ink-muted hover:bg-page"><X className="h-4 w-4" /></button>
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-2">
              {!q && <p className="py-6 text-center text-[14px] text-ink-muted">Start typing to search...</p>}
              {matchedClients.length > 0 && (
                <div>
                  <p className="px-2 py-1.5 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Clients</p>
                  {matchedClients.map((c) => (
                    <button key={c.id} onClick={() => navigate("/admin/clients")} className="flex w-full items-center gap-3 rounded-item px-3 py-2.5 text-left hover:bg-page">
                      <Users className="h-4 w-4 shrink-0 text-ink-muted" />
                      <div className="min-w-0 flex-1"><p className="text-[14px] font-medium">{c.name}</p><p className="text-[12px] text-ink-muted">{c.phoneNormalized.replace(/(\d{5})(\d{5})/, "+91 $1 $2")} - {c.property || "No property"}</p></div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" />
                    </button>
                  ))}
                </div>
              )}
              {matchedUsers.length > 0 && (
                <div>
                  <p className="px-2 py-1.5 text-[12px] font-semibold uppercase tracking-wide text-ink-muted">Brokers / Agents</p>
                  {matchedUsers.map((u) => (
                    <button key={u.id} onClick={() => navigate("/admin/brokers")} className="flex w-full items-center gap-3 rounded-item px-3 py-2.5 text-left hover:bg-page">
                      <UserCog className="h-4 w-4 shrink-0 text-ink-muted" />
                      <div className="min-w-0 flex-1"><p className="text-[14px] font-medium">{u.name}</p><p className="text-[12px] text-ink-muted">{u.loginId} - {u.role}</p></div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" />
                    </button>
                  ))}
                </div>
              )}
              {q && matchedClients.length === 0 && matchedUsers.length === 0 && (
                <p className="py-6 text-center text-[14px] text-ink-muted">No results for "{query}"</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
