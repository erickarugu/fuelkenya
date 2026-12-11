"use client";

import { useState } from "react";

export interface VehiclePreset {
  id: string;
  label: string;
  fuel: "petrol" | "diesel";
  kmPerLitre: number;
  kmPerDay: number;
}

const input =
  "w-full rounded-md border border-black/[0.12] bg-white px-3 py-2 text-base tabular-nums text-stone-900 outline-none focus:border-emerald-600 dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-white";

function kes(n: number) {
  return `KSh ${Math.round(n).toLocaleString("en-KE")}`;
}

export default function VehicleFuelCalc({
  presets, petrolPrice, dieselPrice, town,
}: { presets: VehiclePreset[]; petrolPrice: number; dieselPrice: number; town: string }) {
  const [id, setId] = useState(presets[0].id);
  const p = presets.find((x) => x.id === id)!;
  const [kmPerDay, setKmPerDay] = useState(p.kmPerDay);
  const [kmPerLitre, setKmPerLitre] = useState(p.kmPerLitre);
  const [days, setDays] = useState(26);

  const price = p.fuel === "diesel" ? dieselPrice : petrolPrice;
  const litresPerDay = kmPerLitre > 0 ? kmPerDay / kmPerLitre : 0;
  const perDay = litresPerDay * price;
  const perKm = kmPerLitre > 0 ? price / kmPerLitre : 0;

  const pick = (next: VehiclePreset) => {
    setId(next.id);
    setKmPerDay(next.kmPerDay);
    setKmPerLitre(next.kmPerLitre);
  };

  return (
    <div className="rounded-xl border border-black/[0.09] bg-white p-5 dark:border-white/[0.08] dark:bg-white/[0.03] sm:p-6">
      <p className="mb-2 text-sm font-medium text-stone-900 dark:text-white">Vehicle</p>
      <div className="mb-5 flex flex-wrap gap-2">
        {presets.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => pick(x)}
            aria-pressed={x.id === id}
            className={`rounded-md border px-3 py-1.5 text-sm ${
              x.id === id
                ? "border-emerald-700/50 bg-emerald-50 font-medium text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-black/[0.1] text-stone-700 hover:border-black/[0.25] dark:border-white/[0.12] dark:text-stone-300"
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <label className="text-sm text-stone-600 dark:text-stone-400">
          Kilometres per day
          <input type="number" inputMode="decimal" min={0} value={kmPerDay} onChange={(e) => setKmPerDay(Number(e.target.value))} className={`${input} mt-1`} />
        </label>
        <label className="text-sm text-stone-600 dark:text-stone-400">
          Km per litre
          <input type="number" inputMode="decimal" min={0} step="0.5" value={kmPerLitre} onChange={(e) => setKmPerLitre(Number(e.target.value))} className={`${input} mt-1`} />
        </label>
        <label className="text-sm text-stone-600 dark:text-stone-400">
          Working days a month
          <input type="number" inputMode="numeric" min={0} max={31} value={days} onChange={(e) => setDays(Number(e.target.value))} className={`${input} mt-1`} />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { l: "Per day", v: kes(perDay), s: `${litresPerDay.toFixed(1)} litres` },
          { l: "Per week (6 days)", v: kes(perDay * 6), s: `${(litresPerDay * 6).toFixed(0)} litres` },
          { l: `Per month (${days} days)`, v: kes(perDay * days), s: `${(litresPerDay * days).toFixed(0)} litres` },
        ].map((r) => (
          <div key={r.l} className="rounded-lg bg-stone-50 px-4 py-3 dark:bg-white/[0.04]">
            <p className="text-xs text-stone-500">{r.l}</p>
            <p className="text-2xl font-semibold tabular-nums text-stone-900 dark:text-white">{r.v}</p>
            <p className="text-xs text-stone-500">{r.s}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-stone-600 dark:text-stone-400">
        Fuel costs about <strong className="font-medium text-stone-900 dark:text-white">KSh {perKm.toFixed(2)} per kilometre</strong>, using
        the {p.fuel} price in {town} (KSh {price.toFixed(2)} per litre).
      </p>
    </div>
  );
}
