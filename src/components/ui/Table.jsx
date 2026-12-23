/**
 * Table.jsx - Rounded table with a cream sticky header. It scrolls inside its own box (also sideways on small screens).
 * columns = [{ key, header, render?: (row) => node, className? }]
 *
 * Optional: pass `expandable` + `renderExpanded(row)` to add a per-row chevron that reveals a
 * full-width detail panel under the row. State is internal (a Set of open row keys), so other
 * tables that don't pass these props are completely unaffected.
 */
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { TableSkeleton } from "./Skeleton";
import EmptyState from "./EmptyState";

export default function Table({ columns, rows, rowKey = "id", loading = false, emptyMessage = "Nothing to show yet.", expandable = false, renderExpanded, initialOpenKey }) {
  const [open, setOpen] = useState(() => (expandable && initialOpenKey != null ? new Set([initialOpenKey]) : new Set()));
  const toggle = (k) => setOpen((prev) => { const n = new Set(prev); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  if (loading) return <TableSkeleton />;

  return (
    <div className="overflow-hidden rounded-section border border-card-border bg-card shadow-card">
      <div className="max-h-[70vh] overflow-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
          <thead className="sticky top-0 z-10 bg-topbar">
            <tr>
              {expandable && <th scope="col" className="w-10 border-b border-card-border px-2 py-3" aria-label="Expand" />}
              {columns.map((c) => (
                <th key={c.key} scope="col" className={`border-b border-card-border px-4 py-3 text-meta font-semibold text-ink-muted ${c.className || ""}`}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const k = r[rowKey];
              const isOpen = open.has(k);
              return (
                <FragmentRow key={k} r={r} k={k} isOpen={isOpen}
                  columns={columns} rowKey={rowKey} expandable={expandable}
                  renderExpanded={renderExpanded} toggle={toggle} />
              );
            })}
          </tbody>
        </table>
      </div>
      {!rows.length && <EmptyState message={emptyMessage} />}
    </div>
  );
}

function FragmentRow({ r, k, isOpen, columns, rowKey, expandable, renderExpanded, toggle }) {
  return (
    <>
      <tr className={`border-b border-card-border last:border-0 hover:bg-page/60 ${isOpen ? "bg-page/40" : ""}`}>
        {expandable && (
          <td className="px-2 align-middle">
            <button
              onClick={() => toggle(k)}
              aria-label={isOpen ? "Collapse details" : "Expand details"}
              aria-expanded={isOpen}
              className="flex h-7 w-7 items-center justify-center rounded-pill text-ink-muted transition-all duration-300 ease-out hover:bg-card-border/70 hover:text-ink"
            >
              <ChevronDown className={`h-4 w-4 transition-transform duration-300 ease-out ${isOpen ? "rotate-180" : ""}`} />
            </button>
          </td>
        )}
        {columns.map((c) => <td key={c.key} className={`px-4 py-3 align-middle ${c.className || ""}`}>{c.render ? c.render(r) : r[c.key]}</td>)}
      </tr>
      {expandable && isOpen && renderExpanded && (
        <tr className="border-b border-card-border last:border-0">
          <td colSpan={columns.length + (expandable ? 1 : 0)} className="px-0 py-0">
            <div className="rise-in border-t border-dashed border-card-border bg-page/50 px-5 py-4">{renderExpanded(r)}</div>
          </td>
        </tr>
      )}
    </>
  );
}
