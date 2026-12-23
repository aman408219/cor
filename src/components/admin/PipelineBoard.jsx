"use client";
/** PipelineBoard.jsx - Kanban board with pointer-based drag from grip handle. Cards: name, property, visit date, full broker name, 3-dot menu. */
import { useState, useRef, useCallback, useEffect } from "react";
import { useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { selectUsersById } from "@/store/selectors";
import { PIPELINE_STAGE_ORDER, PIPELINE_STAGE_LABEL } from "@/config/constants";
import { formatDateTime } from "@/utils/date";
import { updateClient } from "@/store/thunks";
import { MoreVertical } from "lucide-react";
import toast from "react-hot-toast";

const STAGE_DOT_COLORS = {
  lead: "bg-chip-blue-icon",
  interested: "bg-chip-green-icon",
  site_visit: "bg-chip-amber-icon",
  offer: "bg-chip-indigo-icon",
  booked: "bg-chip-green-icon",
  sold: "bg-status-green",
};

export default function PipelineBoard() {
  const dispatch = useDispatch();
  const clients = useSelector((s) => s.clients.items);
  const byId = useSelector(selectUsersById);
  const [openMenu, setOpenMenu] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const cardRefs = useRef({});

  const grouped = useMemo(() => {
    const map = {};
    PIPELINE_STAGE_ORDER.forEach((s) => { map[s] = []; });
    clients.forEach((c) => {
      const stage = c.pipelineStage || "lead";
      if (!map[stage]) map[stage] = [];
      map[stage].push(c);
    });
    return map;
  }, [clients]);

  const moveToStage = useCallback(async (clientId, newStage) => {
    try {
      await dispatch(updateClient({ id: clientId, changes: { pipelineStage: newStage }, reason: `Stage: ${PIPELINE_STAGE_LABEL[newStage]}` })).unwrap();
      toast.success(`Moved to ${PIPELINE_STAGE_LABEL[newStage]}`);
    } catch (err) {
      // "Nothing was changed" = already in that stage, ignore
      if (err?.code === "VALIDATION") return;
      toast.error(err?.message || err?.code || "Failed to update stage.");
    }
    setOpenMenu(null);
  }, [dispatch]);

  // --- Pointer-based drag (no draggable attr) ---
  const handleGripDown = useCallback((e, clientId) => {
    e.preventDefault();
    e.stopPropagation();
    const card = cardRefs.current[clientId];
    if (!card) return;
    const rect = card.getBoundingClientRect();

    // Ghost clone
    const ghost = document.createElement("div");
    ghost.style.cssText = `position:fixed;z-index:99999;width:${rect.width}px;background:#fff;border:1px solid #e5e5e5;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,0.15);padding:12px;pointer-events:none;opacity:0.88;`;
    ghost.innerHTML = card.innerHTML;
    ghost.style.left = rect.left + "px";
    ghost.style.top = rect.top + "px";
    document.body.appendChild(ghost);

    card.style.opacity = "0.3";
    const ox = e.clientX - rect.left;
    const oy = e.clientY - rect.top;

    const onMove = (ev) => {
      ghost.style.left = (ev.clientX - ox) + "px";
      ghost.style.top = (ev.clientY - oy) + "px";
      document.querySelectorAll("[data-pipeline-col]").forEach((col) => {
        const r = col.getBoundingClientRect();
        const over = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
        col.classList.toggle("ring-2", over);
        col.classList.toggle("ring-inset", over);
        col.classList.toggle("ring-ink/15", over);
        col.classList.toggle("bg-page/80", over);
        if (over) setDragOverStage(col.dataset.pipelineCol);
      });
    };

    const onUp = (ev) => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      ghost.remove();
      card.style.opacity = "1";
      let dropped = null;
      document.querySelectorAll("[data-pipeline-col]").forEach((col) => {
        col.classList.remove("ring-2", "ring-inset", "ring-ink/15", "bg-page/80");
        const r = col.getBoundingClientRect();
        if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) {
          dropped = col.dataset.pipelineCol;
        }
      });
      if (dropped) moveToStage(clientId, dropped);
      else setDragOverStage(null);
    };

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
  }, [moveToStage]);

  // --- 3-dot menu ---
  const toggleMenu = useCallback((clientId, btnEl) => {
    if (openMenu === clientId) { setOpenMenu(null); return; }
    setOpenMenu(clientId);
    const r = btnEl.getBoundingClientRect();
    setMenuPos({
      top: r.bottom + 4,
      left: Math.max(8, Math.min(r.right - 176, window.innerWidth - 192)),
    });
  }, [openMenu]);

  useEffect(() => {
    if (!openMenu) return;
    const h = (e) => { if (e.key === "Escape") setOpenMenu(null); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [openMenu]);

  const openClient = openMenu ? clients.find((c) => c.id === openMenu) : null;
  const openStageIdx = openClient ? PIPELINE_STAGE_ORDER.indexOf(openClient.pipelineStage || "lead") : -1;
  const nextStages = openStageIdx >= 0 ? PIPELINE_STAGE_ORDER.slice(openStageIdx + 1) : [];

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGE_ORDER.map((stage) => {
          const items = grouped[stage] || [];
          const isWon = stage === "sold";
          const isOver = dragOverStage === stage;
          return (
            <div key={stage}
              data-pipeline-col={stage}
              onDragOver={(e) => { e.preventDefault(); }}
              onDrop={(e) => {
                e.preventDefault();
                const cid = e.dataTransfer.getData("text/plain");
                if (cid) moveToStage(cid, stage);
                setDragOverStage(null);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setDragOverStage((s) => s === stage ? null : s);
              }}
              className={`min-w-[270px] w-[270px] shrink-0 rounded-xl border flex flex-col max-h-[calc(100vh-220px)] transition-all duration-150
                ${isWon ? "border-status-green/30 bg-status-green/[0.03]" : isOver ? "border-ink/15 bg-page/80 ring-2 ring-inset ring-ink/10" : "border-card-border bg-page/50"}`}>
              {/* Header */}
              <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <div className="flex items-center gap-2">
                  <span className={`inline-block h-2.5 w-2.5 rounded-full ${STAGE_DOT_COLORS[stage] || "bg-ink-muted"}`} />
                  <h3 className="text-[13px] font-semibold text-ink">{PIPELINE_STAGE_LABEL[stage] || stage}</h3>
                </div>
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-card-border px-1.5 text-[11px] font-medium text-ink-muted">{items.length}</span>
              </div>

              {/* Cards */}
              <div className="flex-1 overflow-y-auto px-3 space-y-2.5 custom-scrollbar">
                {items.map((c) => {
                  const broker = byId[c.registeredBy];
                  const isMenuOpen = openMenu === c.id;
                  return (
                    <div key={c.id}
                      ref={(el) => { cardRefs.current[c.id] = el; }}
                      data-card-id={c.id}
                      className="relative rounded-xl border border-card-border bg-white p-3 shadow-sm transition-shadow hover:shadow-md select-none">

                      {/* Grip handle (visible, not hidden) */}
                      <div className="absolute left-1 top-3">
                        <span data-drag-handle
                          onPointerDown={(e) => handleGripDown(e, c.id)}
                          className="text-ink-muted/25 cursor-grab text-[10px] leading-none select-none active:cursor-grabbing">⋮⋮</span>
                      </div>

                      {/* Name + Property */}
                      <div className="ml-5">
                        <p className="text-[13px] font-semibold text-ink leading-snug">{c.name}</p>
                        <p className="text-[12px] text-ink-muted mt-0.5 truncate">{c.property || "—"}</p>
                      </div>

                      {/* Visit Date */}
                      {c.visitDateTime && (
                        <p className="text-[11px] text-ink-muted mt-1.5 flex items-center gap-1.5 ml-5">
                          <span className="inline-block h-1 w-1 rounded-full bg-ink-muted/40" />
                          {formatDateTime(c.visitDateTime)}
                        </p>
                      )}

                      {/* Broker (full name) + 3-dot button */}
                      <div className="mt-2.5 flex items-center justify-between ml-5">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-card-border text-[10px] font-bold text-ink-muted">
                            {broker?.name?.charAt(0)?.toUpperCase() || "?"}
                          </span>
                          <span className="text-[11px] text-ink-muted">{broker?.name || "Unknown Broker"}</span>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); toggleMenu(c.id, e.currentTarget); }}
                          onPointerDown={(e) => e.stopPropagation()}
                          className="rounded p-1 text-ink-muted/50 hover:text-ink hover:bg-card-border/60 transition-colors"
                          aria-label="Change stage">
                          <MoreVertical className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Inline dropdown — plain div has no overflow:hidden */}
                      {isMenuOpen && (
                        <div className="absolute right-0 top-full mt-1 z-[9999] w-44 rounded-lg border border-card-border bg-white shadow-xl py-1">
                          {nextStages.length === 0 ? (
                            <p className="px-3 py-2 text-[12px] text-ink-muted">Already at final stage</p>
                          ) : (
                            nextStages.map((s) => (
                              <button key={s} onClick={() => moveToStage(c.id, s)}
                                className="w-full text-left px-3 py-2 text-[13px] text-ink hover:bg-page transition-colors">
                                Move to {PIPELINE_STAGE_LABEL[s] || s}
                              </button>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                {items.length === 0 && (
                  <p className="text-[12px] text-ink-muted/50 text-center py-6 italic">No clients</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
