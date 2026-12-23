"use client";
/**
 * LineChart.jsx - Responsive pure-SVG line chart (no dependencies). Renders a line + soft area
 * fill, grid lines, and axis labels. Re-renders whenever `data` changes, so it's always live.
 * Data: [{ label, value }]. A hover guide shows the exact value at the nearest point.
 */
import { useEffect, useMemo, useRef, useState } from "react";

const H = 260;
const PAD = { l: 48, r: 16, t: 20, b: 30 };

function niceCeil(v) {
  if (v <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return nf * exp;
}

export default function LineChart({ data, color = "#16C784", title, subtitle }) {
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => setWidth(Math.max(320, entries[0].contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geom = useMemo(() => {
    const n = data.length;
    const plotW = Math.max(10, width - PAD.l - PAD.r);
    const plotH = H - PAD.t - PAD.b;
    const values = data.map((d) => d.value);
    const maxVal = Math.max(...values, 0);
    const niceMax = niceCeil(maxVal || 1);
    const x = (i) => PAD.l + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
    const y = (v) => PAD.t + plotH - (v / niceMax) * plotH;
    const line = data.map((d, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(d.value).toFixed(1)}`).join(" ");
    const area = n ? `${line} L ${x(n - 1).toFixed(1)} ${y(0).toFixed(1)} L ${x(0).toFixed(1)} ${y(0).toFixed(1)} Z` : "";
    // y grid: 5 lines from niceMax down to 0
    const ticks = Array.from({ length: 5 }, (_, k) => {
      const val = (niceMax * (4 - k)) / 4;
      return { val: Math.round(val), y: y(val) };
    });
    // x labels: show at most ~6
    const step = Math.max(1, Math.ceil(n / 6));
    return { n, plotW, plotH, x, y, line, area, ticks, step };
  }, [data, width]);

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    if (geom.n === 0) return;
    let best = 0, bestDist = Infinity;
    for (let i = 0; i < geom.n; i++) {
      const dx = Math.abs(px - geom.x(i));
      if (dx < bestDist) { bestDist = dx; best = i; }
    }
    setHover(best);
  };

  const gid = useMemo(() => `lc-${Math.random().toString(36).slice(2, 8)}`, []);

  return (
    <div ref={wrapRef} className="w-full">
      {title && <h3 className="text-[15px] font-semibold text-ink">{title}</h3>}
      {subtitle && <p className="text-meta text-ink-muted">{subtitle}</p>}
      {data.length === 0 ? (
        <div className="flex h-[240px] items-center justify-center text-[14px] text-ink-muted">No data yet. Charts update automatically as you register clients.</div>
      ) : (
        <svg width={width} height={H} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label={title || "Line chart"}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.22" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {geom.ticks.map((tk, i) => (
            <g key={i}>
              <line x1={PAD.l} x2={width - PAD.r} y1={tk.y} y2={tk.y} stroke="#E4F0E9" strokeWidth="1" strokeDasharray={i === geom.ticks.length - 1 ? "0" : "3 4"} />
              <text x={PAD.l - 8} y={tk.y + 4} textAnchor="end" fill="#5E7A6E" fontSize="12">{tk.val}</text>
            </g>
          ))}
          <path d={geom.area} fill={`url(#${gid})`} />
          <path d={geom.line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {data.map((d, i) => (
            (i % geom.step === 0 || i === geom.n - 1) && (
              <text key={i} x={geom.x(i)} y={H - 8} textAnchor="middle" fill="#5E7A6E" fontSize="12">{d.label}</text>
            )
          ))}
          {hover != null && (
            <g>
              <line x1={geom.x(hover)} x2={geom.x(hover)} y1={PAD.t} y2={H - PAD.b} stroke="#5E7A6E" strokeDasharray="3 3" />
              <circle cx={geom.x(hover)} cy={geom.y(data[hover].value)} r="5" fill="#fff" stroke={color} strokeWidth="2.5" />
              <g transform={`translate(${Math.min(Math.max(geom.x(hover) - 45, 4), width - 94)}, ${Math.max(geom.y(data[hover].value) - 46, 4)})`}>
                <rect width="90" height="38" rx="8" fill="#0B2B26" opacity="0.92" />
                <text x="45" y="16" textAnchor="middle" fill="#fff" fontSize="11">{data[hover].label}</text>
                <text x="45" y="31" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">{data[hover].value}</text>
              </g>
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
