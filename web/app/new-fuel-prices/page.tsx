import type { Metadata } from "next";
import Link from "next/link";
import AlertSignup from "@/components/AlertSignup";
import ShareButtons from "@/components/ShareButtons";
import { fetchCyclePrices, fetchCycles, reviewSlug, slugifyTown, type PriceRecord } from "@/lib/api";
import { byTown, change, ksh, shortDate } from "@/lib/review";
import { searchMonth } from "@/lib/seo";
import { pageMeta } from "@/lib/seo";

// A permanent URL for "new fuel prices Kenya": it always shows the latest
// EPRA review, so links shared on the 14th keep working every month.
export const revalidate = 300;

const KEY_TOWNS = ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Thika", "Nyeri", "Garissa"];

async function load() {
  const cycles = await fetchCycles();
  const latest = cycles[0];
  const previous = cycles[1];
  if (!latest) return null;
  const [rows, prevRows] = await Promise.all([
    fetchCyclePrices(latest),
    previous ? fetchCyclePrices(previous) : Promise.resolve([] as PriceRecord[]),
  ]);
  return { latest, rows, prev: byTown(prevRows) };
}

function dayBefore(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function moveText(d: number | null) {
  if (d === null) return "new listing";
  if (d === 0) return "unchanged";
  return `${d > 0 ? "up" : "down"} KSh ${Math.abs(d).toFixed(2)}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const data = await load();
  const nairobi = data?.rows.find((r) => r.town === "Nairobi");
  const before = nairobi ? data!.prev.get("nairobi") : undefined;
  const dP = nairobi ? change(nairobi.super_petrol, before?.super_petrol) : null;
  const title = `New Fuel Prices in Kenya (${searchMonth()}): What EPRA Changed`;
  const description = data
    ? `EPRA's latest review, in force ${shortDate(data.latest.valid_from)} to ${shortDate(data.latest.valid_to)}: ` +
      `Nairobi petrol ${moveText(dP)}. See what changed for petrol, diesel and kerosene in every town.`
    : "The latest EPRA fuel price review for every town in Kenya.";
  return pageMeta({ title, description, path: "/new-fuel-prices", type: "article" });
}

function Move({ d }: { d: number | null }) {
  const cls = d === null || d === 0 ? "text-stone-500" : d > 0 ? "text-red-700 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400";
  return <span className={`text-xs tabular-nums ${cls}`}>{moveText(d)}</span>;
}

export default async function NewFuelPricesPage() {
  const data = await load();
  if (!data) return <p className="mx-auto max-w-3xl px-4 py-16">No price data yet.</p>;
  const { latest, rows, prev } = data;
  const nairobi = rows.find((r) => r.town === "Nairobi") ?? rows[0];
  const nb = prev.get(nairobi.town.toLowerCase());
  const d = {
    petrol: change(nairobi.super_petrol, nb?.super_petrol),
    diesel: change(nairobi.diesel, nb?.diesel),
    kerosene: change(nairobi.kerosene, nb?.kerosene),
  };
  const ups = rows.filter((r) => (change(r.super_petrol, prev.get(r.town.toLowerCase())?.super_petrol) ?? 0) > 0).length;
  const downs = rows.filter((r) => (change(r.super_petrol, prev.get(r.town.toLowerCase())?.super_petrol) ?? 0) < 0).length;
  const key = KEY_TOWNS.map((t) => rows.find((r) => r.town === t)).filter(Boolean) as PriceRecord[];
  const shareText =
    `New EPRA fuel prices (${shortDate(latest.valid_from)} to ${shortDate(latest.valid_to)}): Nairobi petrol ${ksh(nairobi.super_petrol)} (${moveText(d.petrol)}), ` +
    `diesel ${ksh(nairobi.diesel)} (${moveText(d.diesel)}).`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
      <p className="mb-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
        Published {shortDate(dayBefore(latest.valid_from))} · in force {shortDate(latest.valid_from)} to {shortDate(latest.valid_to)}
      </p>
      <h1 className="mb-4 text-3xl font-semibold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
        New fuel prices in Kenya
      </h1>
      <p className="mb-6 max-w-2xl text-lg leading-relaxed text-stone-600 dark:text-stone-400">
        In EPRA&apos;s latest review, petrol in Nairobi is <strong className="font-semibold text-stone-900 dark:text-white">{moveText(d.petrol)}</strong> at{" "}
        {ksh(nairobi.super_petrol)}, diesel is {moveText(d.diesel)} at {ksh(nairobi.diesel)} and kerosene is{" "}
        {moveText(d.kerosene)} at {ksh(nairobi.kerosene)} per litre.
        {ups + downs > 0 && ` Petrol went up in ${ups} towns and down in ${downs}.`}
      </p>
      <div className="mb-10">
        <ShareButtons text={shareText} url="https://fuelkenya.com/new-fuel-prices" label="Share the new prices" />
      </div>

      <h2 className="mb-4 text-lg font-semibold tracking-tight text-stone-900 dark:text-white">Main towns</h2>
      <div className="mb-4 overflow-x-auto rounded-xl border border-black/[0.09] bg-white dark:border-white/[0.08] dark:bg-white/[0.03]">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-black/[0.08] text-left text-stone-500 dark:border-white/[0.08]">
              <th className="px-4 py-3 font-medium">Town</th>
              <th className="px-4 py-3 text-right font-medium">Super Petrol</th>
              <th className="px-4 py-3 text-right font-medium">Diesel</th>
              <th className="px-4 py-3 text-right font-medium">Kerosene</th>
            </tr>
          </thead>
          <tbody>
            {key.map((r) => {
              const b = prev.get(r.town.toLowerCase());
              return (
                <tr key={r.town} className="border-b border-black/[0.05] last:border-0 dark:border-white/[0.05]">
                  <td className="px-4 py-3">
                    <Link href={`/town/${slugifyTown(r.town)}`} className="font-medium text-stone-900 hover:underline dark:text-white">{r.town}</Link>
                  </td>
                  {(["super_petrol", "diesel", "kerosene"] as const).map((k) => (
                    <td key={k} className="px-4 py-3 text-right">
                      <div className="font-medium tabular-nums text-stone-900 dark:text-white">{r[k].toFixed(2)}</div>
                      <Move d={change(r[k], b?.[k])} />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mb-12 text-sm text-stone-600 dark:text-stone-400">
        KSh per litre, EPRA maximum retail price.{" "}
        <Link href={`/epra-review/${reviewSlug(latest.valid_from)}`} className="text-emerald-700 underline underline-offset-2 dark:text-emerald-400">
          See all {rows.length} towns
        </Link>{" "}
        ·{" "}
        <Link href="/cheapest-fuel" className="text-emerald-700 underline underline-offset-2 dark:text-emerald-400">cheapest towns</Link>{" "}
        ·{" "}
        <Link href="/map" className="text-emerald-700 underline underline-offset-2 dark:text-emerald-400">price map</Link>
      </p>

      <div className="mb-12 rounded-xl border border-black/[0.09] bg-stone-50 px-5 py-5 text-sm leading-relaxed text-stone-700 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-stone-300">
        <p className="mb-1 font-medium text-stone-900 dark:text-white">When do prices change next?</p>
        EPRA announces new maximum pump prices on the 14th of every month, usually in the evening, and they apply from
        the 15th. This page updates as soon as the new prices are in.
      </div>

      <AlertSignup source="new-fuel-prices" />
    </div>
  );
}
