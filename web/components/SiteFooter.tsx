import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

const link = "transition-colors hover:text-stone-900 dark:hover:text-stone-200";

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-black/[0.08] px-4 py-10 dark:border-white/[0.07] sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="mb-2 font-semibold text-stone-900 dark:text-white">FuelKenya</p>
          <p className="max-w-sm text-sm leading-relaxed text-stone-500">
            Official maximum pump prices set monthly by the{" "}
            <a href="https://www.epra.go.ke" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-stone-800 dark:hover:text-stone-300">
              Energy and Petroleum Regulatory Authority (EPRA)
            </a>
            , for every town in Kenya. Independent and not affiliated with EPRA.
          </p>
        </div>

        <nav aria-label="Prices" className="flex flex-col gap-2 text-sm text-stone-500">
          <p className="mb-1 font-medium text-stone-900 dark:text-stone-200">Prices</p>
          <Link href="/" className={link}>Today&apos;s prices</Link>
          <Link href="/towns" className={link}>All towns</Link>
          <Link href="/map" className={link}>Price map</Link>
          <Link href="/fuel-cost-calculator" className={link}>Fuel cost calculator</Link>
          <Link href="/epra-review" className={link}>Monthly reviews</Link>
          <Link href="/#alerts" className={link}>Price alerts</Link>
        </nav>

        <nav aria-label="FuelKenya" className="flex flex-col gap-2 text-sm text-stone-500">
          <p className="mb-1 font-medium text-stone-900 dark:text-stone-200">FuelKenya</p>
          <Link href="/about" className={link}>About</Link>
          <Link href="/data" className={link}>Download data</Link>
          <a href="https://docs.fuelkenya.com" target="_blank" rel="noopener noreferrer" className={link}>API docs</a>
          <a href="https://github.com/erickarugu/fuelkenya" target="_blank" rel="noopener noreferrer" className={link}>GitHub</a>
        </nav>
      </div>

      <div className="mx-auto mt-8 flex max-w-6xl flex-col gap-3 border-t border-black/[0.06] pt-6 text-xs text-stone-500 dark:border-white/[0.06] sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} FuelKenya, a product of{" "}
          <a href="https://hubpane.com" target="_blank" rel="noopener" className="font-medium text-stone-700 underline underline-offset-2 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white">
            HubPane
          </a>
          .
        </p>
        <ThemeToggle />
      </div>
    </footer>
  );
}
