import dynamicImport from "next/dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import PriceCard from "@/components/PriceCard";
import RegionVariance from "@/components/RegionVariance";
import SearchBar from "@/components/SearchBar";
import UpdateCountdown from "@/components/UpdateCountdown";
import ReviewDayBanner from "@/components/ReviewDayBanner";
import InfoCards from "@/components/InfoCards";
import AnimatedTownSection from "@/components/AnimatedTownSection";
import TownLinks from "@/components/TownLinks";
import AlertSignup from "@/components/AlertSignup";
import TownPriceMap from "@/components/TownPriceMap";
import ShareButtons from "@/components/ShareButtons";
import { toMapTowns } from "@/lib/mapData";
import { fetchHistory, fetchLatestPrices, fetchTowns, slugifyTown } from "@/lib/api";
import { formatCycle, formatDayMonth, formatMonthYear } from "@/lib/cycle";
import { changeWords, searchMonth } from "@/lib/seo";

// No `dynamic = "force-dynamic"`: reading searchParams already renders this
// page per request, and force-dynamic would also bypass the data cache that
// lib/api relies on, sending ~5 uncached API calls per page view.

const currentYear = new Date().getFullYear();

const FAQ_ITEMS = [
  {
    question: "What is the current price of petrol in [TownName] today?",
    answer:
      "The current EPRA maximum price for Super Petrol in [TownName] is KSh [SuperPrice] per litre, Diesel is KSh [DieselPrice], and Kerosene is KSh [KerosenePrice]. These are the official fuel prices in Kenya set by EPRA for the current pricing cycle."
  },
  {
    question: "What are the current EPRA fuel prices in Kenya?",
    answer:
      "EPRA (Energy and Petroleum Regulatory Authority) publishes maximum pump prices on the 14th of every month. FuelKenya displays the latest official prices for Super Petrol, Diesel, and Kerosene across all towns in Kenya."
  },
  {
    question: "How often do EPRA fuel prices change in Kenya?",
    answer:
      "EPRA updates maximum retail fuel prices on the 14th of every month. The new prices take effect at midnight on the 15th and remain in force until the 14th of the following month."
  },
  {
    question: "Why are fuel prices different across Kenyan towns?",
    answer:
      "EPRA sets town-specific pump prices based on pipeline and road transport costs from Mombasa port. Coastal towns like Mombasa pay the lowest prices, while inland and remote towns like Mandera pay the highest due to longer distribution distances."
  },
  {
    question: "What is the cheapest town for fuel in Kenya?",
    answer:
      "[CheapestAnswer] Coastal towns near Mombasa port pay the least because petroleum products are imported through the port, and prices rise with distance along the pipeline and road network."
  },
  {
    question: "When will EPRA announce the next fuel prices in Kenya?",
    answer:
      "EPRA announces the next month's maximum pump prices on the 14th of every month, with the new prices taking effect from the 15th. FuelKenya shows a live countdown to the next price update so you always know when new prices are coming."
  },
  {
    question: "Do Shell, Total, and Rubis stations follow EPRA fuel prices?",
    answer:
      "Yes. All fuel stations in Kenya, including Shell, TotalEnergies, Rubis (formerly KenolKobil), Vivo Energy, and independent dealers, are required by law to sell at or below the EPRA maximum pump prices. FuelKenya tracks these official EPRA ceiling prices that apply at every station nationwide."
  }
];

function buildFAQ(
  town: string,
  current: { super_petrol: number; diesel: number; kerosene: number } | null,
  cheapest: { town: string; super_petrol: number } | null
) {
  // The cheapest town changes between cycles (Kaloleni, not Mombasa, in
  // Nov 2026), so state this cycle's answer from live data.
  const cheapestAnswer = cheapest
    ? `This cycle the cheapest town for petrol is ${cheapest.town}, at KSh ${cheapest.super_petrol.toFixed(2)} per litre.`
    : "";
  return FAQ_ITEMS.map((item) => {
    const question = item.question.replace(/\[TownName\]/g, town);
    const answer = item.answer
      .replace(/\[CheapestAnswer\] ?/g, cheapestAnswer ? `${cheapestAnswer} ` : "")
      .replace(/\[TownName\]/g, town)
      .replace(/\[SuperPrice\]/g, current ? current.super_petrol.toFixed(2) : "-")
      .replace(/\[DieselPrice\]/g, current ? current.diesel.toFixed(2) : "-")
      .replace(/\[KerosenePrice\]/g, current ? current.kerosene.toFixed(2) : "-");
    return { question, answer };
  });
}

const POPULAR_TOWNS = [
  "Nairobi",
  "Mombasa",
  "Kisumu",
  "Nakuru",
  "Eldoret",
  "Thika"
];

const TrendChart = dynamicImport(() => import("@/components/TrendChart"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center rounded-2xl border border-black/[0.08] dark:border-white/[0.07] bg-black/[0.02] dark:bg-white/[0.02] text-sm text-stone-500">
      Loading chart…
    </div>
  )
});

interface Props {
  searchParams?: { town?: string };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const town = searchParams?.town ? String(searchParams.town) : "Nairobi";
  const [allLatest, history] = await Promise.all([
    fetchLatestPrices(),
    fetchHistory(town)
  ]);
  const current =
    allLatest.find((r) => r.town.toLowerCase() === town.toLowerCase()) ?? null;
  const previous = current && history.length > 1 ? history[1] : null;
  const townCount = allLatest.length;

  // Keep the price out of the title and lead the description with what
  // changed and what the page adds. When the snippet listed every price,
  // searchers got their answer on Google and CTR sat at 0.2%.
  const title = `Petrol Price in Kenya Today (${searchMonth()}): All ${townCount || ""} Towns`.replace("  ", " ");
  const description = current
    ? `${current.town} petrol is ${changeWords(current.super_petrol, previous?.super_petrol ?? null)} this cycle, ` +
      `and EPRA sets new prices on ${formatDayMonth(current.valid_to)}. Find the cheapest of ${townCount} towns, ` +
      `see the price map and get the new prices by email.`
    : `Official EPRA maximum pump prices for Super Petrol, Diesel and Kerosene in every town in Kenya. Compare towns, see prices back to 2010 and get alerts on the 14th.`;

  return {
    title,
    description,
    keywords: [
      "EPRA fuel prices Kenya today",
      "petrol price today Kenya",
      "diesel price Kenya today",
      "kerosene price Kenya",
      "fuel prices in Kenya",
      "current price of petrol in Nairobi",
      `EPRA maximum pump prices ${currentYear}`,
      `fuel prices Kenya ${currentYear}`,
      `new fuel prices Kenya ${currentYear}`,
      "super petrol price Kenya",
      "fuel tracker Kenya",
      "Kenya petrol cost per litre",
      "Nairobi fuel prices",
      "Mombasa fuel prices",
      "Kisumu fuel prices",
      "EPRA price update Kenya",
      "cheapest petrol Kenya",
      "fuel prices Kenya tomorrow",
      "next EPRA fuel prices Kenya",
      "Shell fuel prices Kenya today",
      "Total fuel prices Kenya",
      "Rubis fuel prices Kenya",
      "Vivo Energy fuel prices Kenya",
      "EPRA petrol price today Kenya",
      "latest fuel prices Kenya"
    ],
    alternates: {
      canonical: "https://fuelkenya.com"
    },
    openGraph: {
      title,
      description,
      url: "https://fuelkenya.com",
      type: "website"
    },
    twitter: {
      title,
      description
    }
  };
}

function calculateDelta(current: number, previous: number | null) {
  if (previous === null) return null;
  return Number((current - previous).toFixed(2));
}

function getActiveCycle() {
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth();
  const year = now.getFullYear();

  let startDate: Date, endDate: Date;

  if (day < 15) {
    const sm = month === 0 ? 11 : month - 1;
    const sy = month === 0 ? year - 1 : year;
    startDate = new Date(sy, sm, 15);
    endDate = new Date(year, month, 14);
  } else {
    startDate = new Date(year, month, 15);
    const em = month === 11 ? 0 : month + 1;
    const ey = month === 11 ? year + 1 : year;
    endDate = new Date(ey, em, 14);
  }

  const fmt = (d: Date, yr = false) =>
    d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      ...(yr ? { year: "numeric" } : {})
    });

  return { display: `${fmt(startDate)} – ${fmt(endDate, true)}` };
}

function SectionHeader({ label, sub }: { label: string; sub?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-black/[0.08] pb-3 dark:border-white/[0.08]">
      <h2 className="text-lg font-semibold tracking-tight text-stone-900 dark:text-white">{label}</h2>
      {sub && <span className="text-sm text-stone-500">{sub}</span>}
    </div>
  );
}

function Band({ children, alt = false, id }: { children: React.ReactNode; alt?: boolean; id?: string }) {
  return (
    <section
      id={id}
      className={`scroll-mt-20 py-12 sm:py-16 ${alt ? "border-y border-black/[0.06] bg-stone-50 dark:border-white/[0.05] dark:bg-white/[0.02]" : ""}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">{children}</div>
    </section>
  );
}

function SourceNote({ validFrom, validTo }: { validFrom: string; validTo: string }) {
  return (
    <p className="mt-3 text-xs leading-relaxed text-stone-500">
      Source:{" "}
      <a
        href="https://www.epra.go.ke"
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-stone-800 dark:hover:text-stone-200"
      >
        Energy and Petroleum Regulatory Authority (EPRA)
      </a>{" "}
      maximum retail pump prices, published {formatDayMonth(shiftDay(validFrom, -1))} and in force from{" "}
      {formatDayMonth(validFrom)} to {formatDayMonth(validTo)}. Stations may charge less, never more.{" "}
      <Link href="/about" className="underline underline-offset-2 hover:text-stone-800 dark:hover:text-stone-200">
        How we collect this data
      </Link>
    </p>
  );
}

function shiftDay(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function Page({ searchParams }: Props) {
  const activeTown = searchParams?.town ? String(searchParams.town) : "Nairobi";
  const towns = await fetchTowns();
  const town = towns.includes(activeTown)
    ? activeTown
    : (towns[0] ?? activeTown);

  const [history, latestPrices, allLatestPrices] = await Promise.all([
    fetchHistory(town),
    fetchLatestPrices(town),
    fetchLatestPrices()
  ]);

  const latest = latestPrices[0] ?? history[0] ?? null;
  const prev = history.length > 1 ? history[1] : null;
  const histAsc = [...history].reverse();

  const petrolDelta = latest
    ? calculateDelta(latest.super_petrol, prev?.super_petrol ?? null)
    : null;
  const dieselDelta = latest
    ? calculateDelta(latest.diesel, prev?.diesel ?? null)
    : null;
  const keroseneDelta = latest
    ? calculateDelta(latest.kerosene, prev?.kerosene ?? null)
    : null;

  // Sparklines: last 8 price points per fuel type
  const sparklinePetrol = histAsc.map((h) => h.super_petrol).slice(-8);
  const sparklineDiesel = histAsc.map((h) => h.diesel).slice(-8);
  const sparklineKerosene = histAsc.map((h) => h.kerosene).slice(-8);

  const cycle = getActiveCycle();

  const REGIONAL_TOWNS = [
    "Mombasa",
    "Eldoret",
    "Nakuru",
    "Kisumu",
    "Nairobi",
    "Mandera"
  ];
  const regionalOverview = allLatestPrices
    .filter((r) => REGIONAL_TOWNS.includes(r.town))
    .map((r) => ({ name: r.town, super_petrol: r.super_petrol, diesel: r.diesel, kerosene: r.kerosene }));


  const cheapest =
    allLatestPrices.reduce<(typeof allLatestPrices)[number] | null>(
      (best, r) => (best === null || r.super_petrol < best.super_petrol ? r : best),
      null
    );
  const faqItems = buildFAQ(town, latest, cheapest);

  return (
    <div className="relative min-h-screen">
      <ReviewDayBanner latestValidFrom={latest?.valid_from} />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <div className="pb-8 pt-10 sm:pb-10 sm:pt-16">
          <p className="mb-3 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            EPRA pump prices · {latest ? formatCycle(latest.valid_from, latest.valid_to) : cycle.display}
          </p>
          <h1 className="mb-4 max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-stone-900 dark:text-white sm:text-5xl">
            Fuel prices in Kenya today, for every town
          </h1>
          <p className="mb-7 max-w-2xl text-base leading-relaxed text-stone-600 dark:text-stone-400 sm:text-lg">
            Official maximum pump prices per litre for Super Petrol, Diesel and Kerosene in all{" "}
            {towns.length} towns, as set by the Energy and Petroleum Regulatory Authority.
          </p>

          <div className="relative z-[100] max-w-xl">
            <div className="mb-3">
              <SearchBar key={town} activeTown={town} towns={towns} />
            </div>
            <div className="flex flex-wrap gap-2">
              {POPULAR_TOWNS.filter((t) => towns.includes(t)).map((t) => (
                <Link
                  key={t}
                  href={`?town=${encodeURIComponent(t)}`}
                  className={`rounded-md border px-3 py-1 text-sm transition-colors ${
                    t === town
                      ? "border-emerald-700/40 bg-emerald-50 font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                      : "border-black/[0.1] text-stone-600 hover:border-black/[0.2] hover:text-stone-900 dark:border-white/[0.1] dark:text-stone-400 dark:hover:border-white/20 dark:hover:text-stone-200"
                  }`}
                >
                  {t}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ── Live prices ── animated on town change ──────────────────────────── */}
        <div className="mb-8">
          <SectionHeader label={`Current prices in ${town}`} sub="KSh per litre" />
          <AnimatedTownSection town={town}>
            <div className="grid gap-4 lg:grid-cols-3">
              <PriceCard
                title="Super Petrol"
                value={latest?.super_petrol ?? 0}
                delta={petrolDelta}
                accent="forest"
                sparkline={sparklinePetrol}
              />
              <PriceCard
                title="Diesel"
                value={latest?.diesel ?? 0}
                delta={dieselDelta}
                accent="azure"
                sparkline={sparklineDiesel}
              />
              <PriceCard
                title="Kerosene"
                value={latest?.kerosene ?? 0}
                delta={keroseneDelta}
                accent="obsidian"
                sparkline={sparklineKerosene}
              />
            </div>
          </AnimatedTownSection>
          {latest && <SourceNote validFrom={latest.valid_from} validTo={latest.valid_to} />}
          {latest && (
            <div className="mt-4">
              <ShareButtons
                text={`Fuel prices in ${town} (EPRA, to ${formatDayMonth(latest.valid_to)}): petrol KSh ${latest.super_petrol.toFixed(2)}, diesel KSh ${latest.diesel.toFixed(2)}, kerosene KSh ${latest.kerosene.toFixed(2)} per litre.`}
                url={`https://fuelkenya.com/town/${slugifyTown(town)}`}
                label="Share these prices"
              />
            </div>
          )}
        </div>

        {/* ── Next review ────────────────────────────────────────────────────── */}
        <div className="mb-12 sm:mb-16">
          <UpdateCountdown latestValidFrom={latest?.valid_from} />
        </div>
      </div>

      {/* ── Price history ──────────────────────────────────────────────────── */}
      <Band alt>
        <SectionHeader label="Price history" sub={`${town}, KSh per litre`} />
        <TrendChart history={histAsc} />
        {latest && (
          <p className="mt-4 text-sm text-stone-600 dark:text-stone-400">
            What changed this month:{" "}
            <Link
              href={`/epra-review/${latest.valid_from.slice(0, 7)}`}
              className="text-emerald-700 underline underline-offset-2 dark:text-emerald-400"
            >
              {formatMonthYear(latest.valid_from)} EPRA review for every town
            </Link>
            {" · "}
            <Link href="/epra-review" className="text-emerald-700 underline underline-offset-2 dark:text-emerald-400">
              all reviews since 2010
            </Link>
          </p>
        )}
      </Band>

      {/* ── Map ────────────────────────────────────────────────────────────── */}
      <Band>
        <SectionHeader label="Prices across Kenya" sub="Current cycle, KSh per litre" />
        <TownPriceMap towns={toMapTowns(allLatestPrices)} activeTown={town} height={480} showAllLink />
      </Band>

      {/* ── Town comparison ────────────────────────────────────────────────── */}
      <Band alt>
        <SectionHeader label="Compare major towns" sub="Current cycle, KSh per litre" />
        <p className="-mt-2 mb-5 max-w-2xl text-sm text-stone-600 dark:text-stone-400">
          How {town} compares with Kenya&apos;s main towns. The further from Mombasa, the more fuel costs.
        </p>
        <RegionVariance overview={regionalOverview} activeTown={town} />
      </Band>

      {/* ── Tools ──────────────────────────────────────────────────────────── */}
      <Band>
        <SectionHeader label="More from FuelKenya" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/new-fuel-prices", title: "New fuel prices", body: "What EPRA changed in its latest review." },
            { href: "/cheapest-fuel", title: "Cheapest fuel", body: "All towns ranked, cheapest to dearest." },
            { href: "/map", title: "Price map", body: "Every town's price on one map of Kenya." },
            { href: "/fuel-price-history", title: "Prices by year", body: "How fuel prices have moved since 2010." },
            { href: `/fuel-cost-calculator?town=${encodeURIComponent(town)}`, title: "Trip cost calculator", body: "What a journey will cost at today's prices." },
            { href: `/matatu-fuel-cost?town=${encodeURIComponent(town)}`, title: "Matatu fuel cost", body: "Daily, weekly and monthly diesel cost." },
            { href: `/boda-boda-fuel-cost?town=${encodeURIComponent(town)}`, title: "Boda boda fuel cost", body: "Daily petrol cost and cost per kilometre." },
            { href: "/data", title: "Data and API", body: "Download the full history or embed a chart." },
          ].map((t) => (
            <Link
              key={t.title}
              href={t.href}
              className="group rounded-xl border border-black/[0.09] bg-white p-5 transition-colors hover:border-emerald-700/40 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-emerald-400/40"
            >
              <p className="mb-1 font-medium text-stone-900 group-hover:text-emerald-800 dark:text-white dark:group-hover:text-emerald-400">
                {t.title} <span aria-hidden="true">→</span>
              </p>
              <p className="text-sm text-stone-600 dark:text-stone-400">{t.body}</p>
            </Link>
          ))}
        </div>
      </Band>

      {/* ── Price alerts ───────────────────────────────────────────────────── */}
      <Band alt id="alerts">
        <div className="mx-auto max-w-2xl">
          <AlertSignup source="home" />
        </div>
      </Band>

      {/* ── Background reading ─────────────────────────────────────────────── */}
      <Band>
        <SectionHeader label="Understanding fuel prices in Kenya" />
        <InfoCards />
        <h2 className="mb-4 mt-12 text-lg font-semibold tracking-tight text-stone-900 dark:text-white">
          Frequently asked questions
        </h2>
        <div className="divide-y divide-black/[0.08] rounded-xl border border-black/[0.09] bg-white dark:divide-white/[0.08] dark:border-white/[0.08] dark:bg-white/[0.03]">
          {faqItems.map((item) => (
            <details key={item.question} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-stone-900 dark:text-stone-100">
                {item.question}
                <span className="shrink-0 text-stone-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-stone-600 dark:text-stone-400">{item.answer}</p>
            </details>
          ))}
        </div>
      </Band>

      {/* ── Town pages ─────────────────────────────────────────────────────── */}
      <Band alt>
        <SectionHeader label="Fuel prices by town" />
        <TownLinks towns={towns} />
      </Band>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "FuelKenya",
              url: "https://fuelkenya.com",
              description:
                "Official EPRA maximum pump prices for Super Petrol, Diesel, and Kerosene across all towns in Kenya.",
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate:
                    "https://fuelkenya.com/?town={search_term_string}"
                },
                "query-input": "required name=search_term_string"
              }
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqItems.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer }
              }))
            },
            {
              "@context": "https://schema.org",
              "@type": "Dataset",
              name: "Kenya EPRA Fuel Price Dataset",
              description:
                "Official EPRA (and earlier ERC) maximum pump prices for Super Petrol, Diesel and Kerosene in every Kenyan town, monthly since December 2010.",
              url: "https://fuelkenya.com/data",
              temporalCoverage: "2010-12-15/..",
              spatialCoverage: { "@type": "Place", name: "Kenya" },
              license: "https://creativecommons.org/licenses/by/4.0/",
              isAccessibleForFree: true,
              creator: {
                "@type": "Organization",
                name: "FuelKenya",
                url: "https://fuelkenya.com"
              },
              provider: {
                "@type": "Organization",
                name: "Energy and Petroleum Regulatory Authority (EPRA)",
                url: "https://www.epra.go.ke"
              },
              distribution: [
                {
                  "@type": "DataDownload",
                  encodingFormat: "text/csv",
                  contentUrl: "https://api.fuelkenya.com/v1/export.csv"
                },
                {
                  "@type": "DataDownload",
                  encodingFormat: "application/json",
                  contentUrl: "https://api.fuelkenya.com/v1/export.json"
                }
              ]
            }
          ])
        }}
      />
    </div>
  );
}
