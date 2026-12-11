import type { Metadata } from "next";
import { pageMeta, searchMonth } from "@/lib/seo";
import FuelEstimator from "@/components/FuelEstimator";
import SearchBar from "@/components/SearchBar";
import { fetchLatestPrices, fetchTowns } from "@/lib/api";
import { formatCycle } from "@/lib/cycle";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    title: `Fuel Cost Calculator Kenya (${searchMonth()})`,
    description:
      "Work out what a trip will cost in fuel at today's official EPRA pump price in your town. Enter the distance and your car's consumption.",
    path: "/fuel-cost-calculator",
  });
}

type Props = { searchParams?: { town?: string | string[] } };

export default async function FuelCostCalculatorPage({ searchParams }: Props) {
  const requested = searchParams?.town ? String(searchParams.town) : "Nairobi";
  const towns = await fetchTowns();
  const town = towns.includes(requested) ? requested : "Nairobi";
  const [latest] = await fetchLatestPrices(town);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8 sm:py-14">
      <p className="mb-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
        Fuel cost calculator{latest ? ` · ${formatCycle(latest.valid_from, latest.valid_to)}` : ""}
      </p>
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-stone-900 dark:text-white sm:text-4xl">
        What will your trip cost in fuel?
      </h1>
      <p className="mb-6 text-base leading-relaxed text-stone-600 dark:text-stone-400">
        Uses the official maximum pump price in {town}. Pick a different town to use its prices.
      </p>
      <div className="relative z-[100] mb-6 max-w-md">
        <SearchBar key={town} activeTown={town} towns={towns} />
      </div>
      <FuelEstimator petrolPrice={latest?.super_petrol ?? 0} dieselPrice={latest?.diesel ?? 0} town={town} />
      <p className="mt-4 text-xs text-stone-500">
        The result is an estimate at the EPRA maximum price. Many stations sell slightly below it.
      </p>
    </div>
  );
}
