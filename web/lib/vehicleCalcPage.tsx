import SearchBar from "@/components/SearchBar";
import ShareButtons from "@/components/ShareButtons";
import VehicleFuelCalc, { type VehiclePreset } from "@/components/VehicleFuelCalc";
import { fetchLatestPrices, fetchTowns } from "@/lib/api";
import { formatCycle } from "@/lib/cycle";

// Shared body for the matatu and boda boda calculator pages.
export async function VehicleCalcPage({
  requestedTown, heading, intro, presets, notes, shareText, path,
}: {
  requestedTown?: string;
  heading: string;
  intro: string;
  presets: VehiclePreset[];
  notes: string[];
  shareText: string;
  path: string;
}) {
  const towns = await fetchTowns();
  const town = requestedTown && towns.includes(requestedTown) ? requestedTown : "Nairobi";
  const [latest] = await fetchLatestPrices(town);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8 sm:py-14">
      <p className="mb-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
        Fuel cost calculator{latest ? ` · ${formatCycle(latest.valid_from, latest.valid_to)}` : ""}
      </p>
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-stone-900 dark:text-white sm:text-4xl">{heading}</h1>
      <p className="mb-6 text-base leading-relaxed text-stone-600 dark:text-stone-400">{intro}</p>
      <p className="mb-2 text-sm text-stone-600 dark:text-stone-400">Using prices in</p>
      <div className="relative z-[100] mb-6 max-w-md">
        <SearchBar key={town} activeTown={town} towns={towns} />
      </div>
      <VehicleFuelCalc presets={presets} petrolPrice={latest?.super_petrol ?? 0} dieselPrice={latest?.diesel ?? 0} town={town} />
      <ul className="mt-6 list-disc space-y-1.5 pl-5 text-sm text-stone-600 dark:text-stone-400">
        {notes.map((n) => <li key={n}>{n}</li>)}
      </ul>
      <div className="mt-8">
        <ShareButtons text={shareText} url={`https://fuelkenya.com${path}`} />
      </div>
    </div>
  );
}
