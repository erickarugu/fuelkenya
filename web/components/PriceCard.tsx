interface PriceCardProps {
  title: string;
  value: number;
  delta: number | null;
  accent: "forest" | "maasai" | "azure" | "obsidian";
  sparkline?: number[];
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const W = 72, H = 24;

  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((v - min) / range) * (H - 3) - 1.5;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const lastX = W;
  const lastY = H - ((data[data.length - 1] - min) / range) * (H - 3) - 1.5;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="overflow-visible">
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
      <circle cx={lastX} cy={lastY} r="2.5" fill={color} opacity="0.8" />
    </svg>
  );
}

// One muted tone per fuel, used only for the small dot and the sparkline, so
// the three cards read as a set. Red and green are reserved for price moves.
const ACCENT = {
  forest:   { dot: "bg-emerald-600", spark: "#059669" },
  maasai:   { dot: "bg-red-600",     spark: "#dc2626" },
  azure:    { dot: "bg-sky-600",     spark: "#0284c7" },
  obsidian: { dot: "bg-amber-600",   spark: "#d97706" },
} as const;

export default function PriceCard({ title, value, delta, accent, sparkline }: PriceCardProps) {
  const c = ACCENT[accent];

  const dir = delta === null ? "neutral" : delta < 0 ? "down" : delta > 0 ? "up" : "flat";

  const pct = (() => {
    if (!delta || !value) return null;
    const prev = value - delta;
    if (prev <= 0) return null;
    return Math.abs((delta / prev) * 100).toFixed(1);
  })();

  const changeClass =
    dir === "down" ? "text-emerald-700 dark:text-emerald-400" :
    dir === "up"   ? "text-red-700 dark:text-red-400" :
    "text-stone-500";

  const changeLabel =
    dir === "down" ? `Down KSh ${Math.abs(delta!).toFixed(2)}${pct ? ` (${pct}%)` : ""}` :
    dir === "up"   ? `Up KSh ${Math.abs(delta!).toFixed(2)}${pct ? ` (${pct}%)` : ""}` :
    dir === "flat" ? "No change from last cycle" : "";

  return (
    <div className="rounded-xl border border-black/[0.09] bg-white p-6 dark:border-white/[0.08] dark:bg-white/[0.03]">
      <div className="mb-3 flex items-center gap-2">
        <span className={`h-2 w-2 shrink-0 rounded-full ${c.dot}`} aria-hidden="true" />
        <p className="text-sm font-medium text-stone-700 dark:text-stone-300">{title}</p>
      </div>

      <div className="mb-4 flex items-baseline gap-1.5">
        <span className="text-sm font-medium text-stone-500">KSh</span>
        <span className="text-4xl font-semibold leading-none tracking-tight text-stone-900 tabular-nums dark:text-white">
          {value > 0 ? value.toFixed(2) : "-"}
        </span>
        <span className="text-sm text-stone-500">/ litre</span>
      </div>

      <div className="flex items-end justify-between gap-3 border-t border-black/[0.06] pt-3 dark:border-white/[0.06]">
        <span className={`text-xs font-medium tabular-nums ${changeClass}`}>
          {changeLabel}
          {dir === "up" || dir === "down" ? <span className="text-stone-500"> vs last cycle</span> : null}
        </span>
        {sparkline && sparkline.length >= 2 && (
          <Sparkline data={sparkline} color={c.spark} />
        )}
      </div>
    </div>
  );
}
