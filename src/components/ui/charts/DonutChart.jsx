"use client";
/**
 * DonutChart.jsx - Responsive pure-SVG donut chart (no dependencies). Segments are computed from
 * `data`, so the chart always reflects the current records. Shows a total in the center, a
 * colored legend, and per-segment hover highlighting.
 * Data: [{ label, value, color }].
 */
import { useMemo, useState } from "react";

const R = 84;
const STROKE = 30;
const SIZE = 220;
const C = SIZE / 2;
const CIRC = 2 * Math.PI * R;

export default function DonutChart({ data, title, subtitle }) {
  const [active, setActive] = useState(null);
  const total = data.reduce((s, d) => s + d.value, 0);

  // Precompute each slice's start angle + length so hover can dim the rest.
  const slices = useMemo(() => {
    let acc = 0;
    return data.map((d) => {
      const frac = total ? d.value / total : 0;
      const start = acc;
      acc += frac;
      return { ...d, frac, start };
    });
  }, [data, total]);

  const activeSlice = active != null ? slices[active] : null;
  const centerValue = activeSlice ? activeSlice.value : total;
  const centerLabel = activeSlice ? activeSlice.label : "Total";

  return (
    <div>
      {title && <h3 className="text-[15px] font-semibold text-ink">{title}</h3>}
      {subtitle && <p className="text-meta text-ink-muted">{subtitle}</p>}
      <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={title || "Donut chart"}>
          <circle cx={C} cy={C} r={R} fill="none" stroke="#E4F0E9" strokeWidth={STROKE} opacity={total ? 0.35 : 0.15} />
          {total === 0 ? (
            <text x={C} y={C + 6} textAnchor="middle" fill="#5E7A6E" fontSize="14">No data yet</text>
          ) : (
            <>
              {slices.map((s, i) => {
                if (s.frac <= 0) return null;
                const len = s.frac * CIRC;
                const dim = active != null && active !== i;
                return (
                  <circle
                    key={i}
                    cx={C} cy={C} r={R} fill="none"
                    stroke={s.color}
                    strokeWidth={active === i ? STROKE + 4 : STROKE}
                    strokeDasharray={`${len} ${CIRC - len}`}
                    strokeDashoffset={-s.start * CIRC}
                    strokeLinecap="butt"
                    opacity={dim ? 0.35 : 1}
                    transform={`rotate(-90 ${C} ${C})`}
                    style={{ transition: "opacity .2s ease, stroke-width .2s ease" }}
                    onMouseEnter={() => setActive(i)}
                    onMouseLeave={() => setActive(null)}
                  />
                );
              })}
              <text x={C} y={C - 4} textAnchor="middle" fontSize="30" fontWeight="700" fill="#0B2B26">{centerValue}</text>
              <text x={C} y={C + 18} textAnchor="middle" fontSize="13" fill="#5E7A6E">{centerLabel}</text>
            </>
          )}
        </svg>

        <ul className="space-y-2">
          {data.map((d, i) => (
            <li key={i} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}
              className="flex cursor-default items-center gap-2.5 text-[14px]">
              <span className="h-3 w-3 rounded-full" style={{ background: d.color }} aria-hidden />
              <span className="text-ink-muted">{d.label}</span>
              <span className="ml-auto font-semibold tabular-nums">{d.value}</span>
              <span className="w-12 text-right tabular-nums text-meta text-ink-muted">{total ? Math.round((d.value / total) * 100) : 0}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
