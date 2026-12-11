"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";

export type MapFuel = "super_petrol" | "diesel" | "kerosene";
export interface MapTown {
  town: string;
  slug: string;
  lat: number;
  lng: number;
  super_petrol: number;
  diesel: number;
  kerosene: number;
}

// Leaflet touches `window`, so the map itself only renders in the browser.
const Inner = dynamic(() => import("@/components/TownPriceMapInner"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-xl bg-black/[0.04] dark:bg-white/[0.04]" />,
});

const FUELS: { key: MapFuel; label: string }[] = [
  { key: "super_petrol", label: "Petrol" },
  { key: "diesel", label: "Diesel" },
  { key: "kerosene", label: "Kerosene" },
];

export default function TownPriceMap({
  towns, activeTown, height = 520, showAllLink = false,
}: { towns: MapTown[]; activeTown?: string; height?: number; showAllLink?: boolean }) {
  const [fuel, setFuel] = useState<MapFuel>("super_petrol");

  const { min, max, cheapest, dearest } = useMemo(() => {
    const valid = towns.filter((t) => t[fuel] > 0);
    const byPrice = [...valid].sort((a, b) => a[fuel] - b[fuel]);
    return {
      min: byPrice[0]?.[fuel] ?? 0,
      max: byPrice[byPrice.length - 1]?.[fuel] ?? 0,
      cheapest: byPrice[0],
      dearest: byPrice[byPrice.length - 1],
    };
  }, [towns, fuel]);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Fuel type" className="inline-flex rounded-md border border-black/[0.1] p-0.5 dark:border-white/[0.1]">
          {FUELS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={fuel === f.key}
              onClick={() => setFuel(f.key)}
              className={`rounded px-3 py-1 text-sm transition-colors ${
                fuel === f.key
                  ? "bg-stone-900 font-medium text-white dark:bg-white dark:text-stone-900"
                  : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <span className="tabular-nums">KSh {min.toFixed(2)}</span>
          <span
            className="h-2 w-28 rounded-full"
            style={{ background: "linear-gradient(90deg, rgb(5,150,105), rgb(217,119,6), rgb(220,38,38))" }}
            aria-hidden="true"
          />
          <span className="tabular-nums">KSh {max.toFixed(2)}</span>
        </div>
      </div>

      <div className="h-[420px] sm:h-[var(--map-h)]" style={{ ["--map-h" as string]: `${height}px` }}>
        <Inner towns={towns} fuel={fuel} min={min} max={max} activeTown={activeTown} />
      </div>

      <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
        {cheapest && dearest && (
          <>
            Cheapest: <strong className="font-medium text-stone-900 dark:text-white">{cheapest.town}</strong> at KSh{" "}
            {cheapest[fuel].toFixed(2)}. Dearest:{" "}
            <strong className="font-medium text-stone-900 dark:text-white">{dearest.town}</strong> at KSh{" "}
            {dearest[fuel].toFixed(2)}. Tap a town for all three prices.
          </>
        )}
        {showAllLink && (
          <>
            {" "}
            <Link href="/map" className="text-emerald-700 underline underline-offset-2 dark:text-emerald-400">
              Open the full map
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
