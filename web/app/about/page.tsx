import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";

export const metadata: Metadata = pageMeta({
  title: "About FuelKenya: Where Our Fuel Price Data Comes From",
  description:
    "FuelKenya publishes the official EPRA maximum pump prices for every town in Kenya. A HubPane product. Learn where the data comes from, how often it updates and how to contact us.",
  path: "/about",
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-black/[0.08] py-8 dark:border-white/[0.08]">
      <h2 className="mb-3 text-lg font-semibold tracking-tight text-stone-900 dark:text-white">{title}</h2>
      <div className="space-y-3 text-base leading-relaxed text-stone-600 dark:text-stone-400">{children}</div>
    </section>
  );
}

const linkClass = "text-emerald-700 underline underline-offset-2 hover:text-emerald-900 dark:text-emerald-400 dark:hover:text-emerald-300";

export default function AboutPage() {
  return (
    <div className="min-h-screen px-4 py-10 text-stone-900 dark:text-stone-100 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">About FuelKenya</h1>
        <p className="mb-8 text-lg leading-relaxed text-stone-600 dark:text-stone-400">
          FuelKenya makes Kenya&apos;s official fuel prices easy to find, compare and reuse. Every price on
          this site is the maximum pump price set by the regulator for that town and month.
        </p>

        <Section title="Where the data comes from">
          <p>
            The{" "}
            <a href="https://www.epra.go.ke" target="_blank" rel="noopener noreferrer" className={linkClass}>
              Energy and Petroleum Regulatory Authority (EPRA)
            </a>{" "}
            reviews fuel prices on the 14th of every month and publishes the maximum retail price of Super
            Petrol, Diesel and Kerosene for each town. The new prices apply from the 15th of that month to the
            14th of the next.
          </p>
          <p>
            We take those figures from EPRA&apos;s published price notices, check them, and load them into our
            database, usually within hours of publication. History goes back to December 2010, including
            figures from EPRA&apos;s predecessor, the Energy Regulatory Commission.
          </p>
        </Section>

        <Section title="What the prices mean">
          <p>
            EPRA prices are ceilings. A station may sell below them but may not legally charge more. Prices
            differ between towns mainly because of the cost of moving fuel inland from Mombasa.
          </p>
        </Section>

        <Section title="Who runs FuelKenya">
          <p>
            FuelKenya is a product of{" "}
            <a href="https://hubpane.com" target="_blank" rel="noopener" className={linkClass}>HubPane</a>, which
            builds and maintains the site, the price database and the public API.
          </p>
          <p>
            FuelKenya is independent. It is not run by, or affiliated with, EPRA or any oil
            marketing company. If a figure here ever differs from EPRA&apos;s official notice, the EPRA notice
            is correct, and we would like to hear about it.
          </p>
        </Section>

        <Section title="Open data">
          <p>
            The full price history is free to{" "}
            <Link href="/data" className={linkClass}>download</Link> or query through our{" "}
            <a href="https://docs.fuelkenya.com" target="_blank" rel="noopener noreferrer" className={linkClass}>
              public API
            </a>
            , and the site&apos;s code is{" "}
            <a href="https://github.com/erickarugu/fuelkenya" target="_blank" rel="noopener noreferrer" className={linkClass}>
              open source
            </a>
            .
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Spotted an error, or want to use the data? Email{" "}
            <a href="mailto:alerts@fuelkenya.com" className={linkClass}>alerts@fuelkenya.com</a>.
          </p>
        </Section>
      </div>
    </div>
  );
}
