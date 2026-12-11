import type { Metadata } from "next";
import TownPriceMap from "@/components/TownPriceMap";
import { fetchLatestPrices } from "@/lib/api";
import { formatCycle } from "@/lib/cycle";
import { toMapTowns } from "@/lib/mapData";

// Same refresh window as the price data; an upload also clears it via /api/revalidate.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Kenya Fuel Price Map: Petrol, Diesel and Kerosene by Town",
  description:
    "Map of the official EPRA maximum pump prices for Super Petrol, Diesel and Kerosene in every town in Kenya. See where fuel is cheapest and dearest.",
  alternates: { canonical: "https://fuelkenya.com/map" },
};

export default async function MapPage() {
  const latest = await fetchLatestPrices();
  const towns = toMapTowns(latest);
  const cycle = latest[0] ? formatCycle(latest[0].valid_from, latest[0].valid_to) : "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14">
      <p className="mb-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">EPRA pump prices · {cycle}</p>
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
        Fuel price map of Kenya
      </h1>
      <p className="mb-8 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-stone-400">
        The official maximum pump price in {towns.length} towns. Prices are lowest near Mombasa, where fuel is
        imported, and rise with the distance it travels inland.
      </p>
      <TownPriceMap towns={towns} height={640} />
    </div>
  );
}
