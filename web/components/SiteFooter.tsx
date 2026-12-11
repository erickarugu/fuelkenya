import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

const GROUPS: { title: string; links: { href: string; label: string; external?: boolean }[] }[] = [
  {
    title: "Prices",
    links: [
      { href: "/", label: "Today's prices" },
      { href: "/new-fuel-prices", label: "New fuel prices" },
      { href: "/cheapest-fuel", label: "Cheapest fuel" },
      { href: "/towns", label: "All towns" },
      { href: "/map", label: "Price map" },
    ],
  },
  {
    title: "Tools",
    links: [
      { href: "/fuel-cost-calculator", label: "Trip cost" },
      { href: "/matatu-fuel-cost", label: "Matatu fuel cost" },
      { href: "/boda-boda-fuel-cost", label: "Boda boda fuel cost" },
      { href: "/#alerts", label: "Price alerts" },
    ],
  },
  {
    title: "History and data",
    links: [
      { href: "/epra-review", label: "Monthly reviews" },
      { href: "/fuel-price-history", label: "Prices by year" },
      { href: "/data", label: "Download data" },
      { href: "https://docs.fuelkenya.com", label: "API docs", external: true },
    ],
  },
  {
    title: "FuelKenya",
    links: [
      { href: "/about", label: "About" },
      { href: "mailto:alerts@fuelkenya.com", label: "Contact", external: true },
      { href: "https://github.com/erickarugu/fuelkenya", label: "GitHub", external: true },
    ],
  },
];

const linkCls = "text-sm text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-white";

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-black/[0.08] bg-stone-50 dark:border-white/[0.07] dark:bg-white/[0.02]">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-12 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-xs">
            <Link href="/" className="mb-3 flex items-center gap-2.5">
              <img src="/kenya-fuel-logo.png" alt="" className="h-7 w-7 rounded-md" />
              <span className="text-base font-semibold tracking-tight text-stone-900 dark:text-white">FuelKenya</span>
            </Link>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              Official EPRA maximum pump prices for every town in Kenya, updated on the 14th of each month.
              Independent, not affiliated with EPRA.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {GROUPS.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <p className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">{g.title}</p>
                <ul className="space-y-2">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      {l.external ? (
                        <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={linkCls}>
                          {l.label}
                        </a>
                      ) : (
                        <Link href={l.href} className={linkCls}>{l.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-black/[0.08] pt-6 text-xs text-stone-500 dark:border-white/[0.07] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} FuelKenya, a product of{" "}
            <a href="https://hubpane.com" target="_blank" rel="noopener" className="font-medium text-stone-700 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white">
              HubPane
            </a>
            . Data:{" "}
            <a href="https://www.epra.go.ke" target="_blank" rel="noopener noreferrer" className="hover:text-stone-800 dark:hover:text-stone-300">
              EPRA
            </a>
            , CC BY 4.0.
          </p>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
