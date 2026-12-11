import type { Metadata } from "next";
import Link from "next/link";
import ShareButtons from "@/components/ShareButtons";
import { fetchLatestPrices, slugifyTown, type PriceRecord } from "@/lib/api";
import { formatCycle } from "@/lib/cycle";
import { searchMonth } from "@/lib/seo";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;

type Fuel = "super_petrol" | "diesel" | "kerosene";
const FUELS: { key: Fuel; label: string; slug: string }[] = [
  { key: "super_petrol", label: "Super Petrol", slug: "petrol" },
  { key: "diesel", label: "Diesel", slug: "diesel" },
  { key: "kerosene", label: "Kerosene", slug: "kerosene" },
];

export async function generateMetadata(): Promise<Metadata> {
  const rows = await fetchLatestPrices();
  const cheapest = [...rows].sort((a, b) => a.super_petrol - b.super_petrol)[0];
  const title = `Cheapest Fuel in Kenya (${searchMonth()}): Towns Ranked`;
  const description = cheapest
    ? `Which Kenyan towns have the cheapest and most expensive petrol, diesel and kerosene this month? ` +
      `${cheapest.town} is cheapest for petrol. See the top 15 and bottom 15 of ${rows.length} towns.`
    : "Kenyan towns ranked by official EPRA fuel prices.";
  return pageMeta({ title, description, path: "/cheapest-fuel", type: "website" });
}

function Ranking({ title, rows, fuel, start }: { title: string; rows: PriceRecord[]; fuel: Fuel; start: number }) {
  return (
    <div className="rounded-xl border border-black/[0.09] bg-white dark:border-white/[0.08] dark:bg-white/[0.03]">
      <p className="border-b border-black/[0.08] px-4 py-3 text-sm font-medium text-stone-900 dark:border-white/[0.08] dark:text-white">{title}</p>
      <ol>
        {rows.map((r, i) => (
          <li key={r.town} className="flex items-center gap-3 border-b border-black/[0.05] px-4 py-2.5 text-sm last:border-0 dark:border-white/[0.05]">
            <span className="w-6 shrink-0 text-right tabular-nums text-stone-400">{start + i}</span>
            <Link href={`/town/${slugifyTown(r.town)}`} className="min-w-0 flex-1 truncate text-stone-800 hover:underline dark:text-stone-200">
              {r.town}
            </Link>
            <span className="font-medium tabular-nums text-stone-900 dark:text-white">{r[fuel].toFixed(2)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default async function CheapestFuelPage() {
  const rows = (await fetchLatestPrices()).filter((r) => r.super_petrol > 0);
  const cycle = rows[0] ? formatCycle(rows[0].valid_from, rows[0].valid_to) : "";
  const N = 15;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14">
      <p className="mb-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">EPRA pump prices · {cycle}</p>
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
        Cheapest and most expensive fuel in Kenya
      </h1>
      <p className="mb-6 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-stone-400">
        All {rows.length} towns ranked by the official maximum pump price for this cycle. Fuel is cheapest near Mombasa,
        where it is imported, and dearest in the far north and north-east.
      </p>

      {FUELS.map((f) => {
        const sorted = [...rows].sort((a, b) => a[f.key] - b[f.key]);
        const lo = sorted[0], hi = sorted[sorted.length - 1];
        const gap = hi[f.key] - lo[f.key];
        return (
          <section key={f.key} id={f.slug} className="mb-14 scroll-mt-20">
            <h2 className="mb-1 text-xl font-semibold tracking-tight text-stone-900 dark:text-white">{f.label}</h2>
            <p className="mb-4 text-sm text-stone-600 dark:text-stone-400">
              Cheapest in {lo.town} at KSh {lo[f.key].toFixed(2)}, dearest in {hi.town} at KSh {hi[f.key].toFixed(2)}: a gap of
              KSh {gap.toFixed(2)} per litre, or KSh {(gap * 40).toFixed(0)} on a 40 litre tank.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <Ranking title={`Cheapest ${N}`} rows={sorted.slice(0, N)} fuel={f.key} start={1} />
              <Ranking title={`Most expensive ${N}`} rows={sorted.slice(-N).reverse()} fuel={f.key} start={1} />
            </div>
          </section>
        );
      })}

      <ShareButtons
        text={`Cheapest and most expensive fuel in Kenya this month, all ${rows.length} towns ranked:`}
        url="https://fuelkenya.com/cheapest-fuel"
      />
      <p className="mt-6 text-sm text-stone-600 dark:text-stone-400">
        Prefer a picture? See the <Link href="/map" className="text-emerald-700 underline underline-offset-2 dark:text-emerald-400">fuel price map</Link>.
      </p>
    </div>
  );
}
