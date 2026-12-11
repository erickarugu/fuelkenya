import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import dynamicImport from "next/dynamic";
import Link from "next/link";
import ShareButtons from "@/components/ShareButtons";
import { fetchHistory, type PriceRecord } from "@/lib/api";
import { formatMonthYear } from "@/lib/cycle";

export const revalidate = 3600;

const TrendChart = dynamicImport(() => import("@/components/TrendChart"), {
  ssr: false,
  loading: () => <div className="h-[360px] animate-pulse rounded-xl bg-black/[0.04] dark:bg-white/[0.04]" />,
});

type Fuel = "super_petrol" | "diesel" | "kerosene";

function yearRows(history: PriceRecord[]) {
  const asc = [...history].sort((a, b) => a.valid_from.localeCompare(b.valid_from));
  const years = new Map<string, PriceRecord[]>();
  for (const r of asc) {
    const y = r.valid_from.slice(0, 4);
    if (!years.has(y)) years.set(y, []);
    years.get(y)!.push(r);
  }
  const stat = (rs: PriceRecord[], k: Fuel) => {
    const v = rs.map((r) => r[k]).filter((x) => x > 0);
    return { avg: v.reduce((a, b) => a + b, 0) / (v.length || 1), min: Math.min(...v), max: Math.max(...v), end: v[v.length - 1] };
  };
  return [...years.entries()].map(([year, rs]) => ({
    year,
    petrol: stat(rs, "super_petrol"),
    diesel: stat(rs, "diesel"),
    kerosene: stat(rs, "kerosene"),
  }));
}

export async function generateMetadata(): Promise<Metadata> {
  const h = await fetchHistory("Nairobi");
  const first = h.length ? h[h.length - 1].valid_from.slice(0, 4) : "2010";
  const title = `Fuel Prices in Kenya by Year (${first} to ${new Date().getFullYear()})`;
  const description =
    `How petrol, diesel and kerosene prices in Kenya have changed every year since ${first}: yearly average, ` +
    `high and low EPRA prices in Nairobi, with a chart of every monthly review.`;
  return pageMeta({ title, description, path: "/fuel-price-history", type: "website" });
}

export default async function FuelPriceHistoryPage() {
  const history = await fetchHistory("Nairobi");
  const rows = yearRows(history);
  const first = rows[0];
  const last = rows[rows.length - 1];
  const petrolRise = first && last ? ((last.petrol.end - first.petrol.avg) / first.petrol.avg) * 100 : 0;
  const peak = [...history].sort((a, b) => b.super_petrol - a.super_petrol)[0];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
      <p className="mb-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">Nairobi · EPRA and ERC prices</p>
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
        Fuel prices in Kenya by year
      </h1>
      {first && last && (
        <p className="mb-8 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-stone-400">
          Petrol in Nairobi averaged KSh {first.petrol.avg.toFixed(2)} a litre in {first.year} and costs KSh{" "}
          {last.petrol.end.toFixed(2)} today, {petrolRise >= 0 ? "up" : "down"} {Math.abs(petrolRise).toFixed(0)}%.
          {peak && ` The highest price on record was KSh ${peak.super_petrol.toFixed(2)}, in ${formatMonthYear(peak.valid_from)}.`}
        </p>
      )}

      <div className="mb-12">
        <TrendChart history={history} initialDuration="All" />
      </div>

      <h2 className="mb-4 text-lg font-semibold tracking-tight text-stone-900 dark:text-white">Year by year</h2>
      <div className="overflow-x-auto rounded-xl border border-black/[0.09] bg-white dark:border-white/[0.08] dark:bg-white/[0.03]">
        <table className="w-full min-w-[620px] text-sm">
          <thead>
            <tr className="border-b border-black/[0.08] text-left text-stone-500 dark:border-white/[0.08]">
              <th className="px-4 py-3 font-medium">Year</th>
              <th className="px-4 py-3 text-right font-medium">Petrol avg</th>
              <th className="px-4 py-3 text-right font-medium">Petrol low to high</th>
              <th className="px-4 py-3 text-right font-medium">Diesel avg</th>
              <th className="px-4 py-3 text-right font-medium">Kerosene avg</th>
            </tr>
          </thead>
          <tbody>
            {[...rows].reverse().map((r) => (
              <tr key={r.year} className="border-b border-black/[0.05] last:border-0 dark:border-white/[0.05]">
                <td className="px-4 py-2.5 font-medium text-stone-900 dark:text-white">{r.year}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{r.petrol.avg.toFixed(2)}</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-stone-500">{r.petrol.min.toFixed(2)} to {r.petrol.max.toFixed(2)}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{r.diesel.avg.toFixed(2)}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{r.kerosene.avg.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
        KSh per litre in Nairobi, averaged over each year&apos;s monthly reviews. For other towns, open a{" "}
        <Link href="/towns" className="text-emerald-700 underline underline-offset-2 dark:text-emerald-400">town page</Link>, or{" "}
        <Link href="/data" className="text-emerald-700 underline underline-offset-2 dark:text-emerald-400">download the full data</Link>.
      </p>
      <div className="mt-8">
        <ShareButtons text="How fuel prices in Kenya have changed every year since 2010:" url="https://fuelkenya.com/fuel-price-history" />
      </div>
    </div>
  );
}
