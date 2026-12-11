import type { Metadata } from "next";
import { VehicleCalcPage } from "@/lib/vehicleCalcPage";
import { pageMeta, searchMonth } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    title: `Boda Boda Fuel Cost Calculator (${searchMonth()})`,
    description:
      "How much does a boda boda or tuk-tuk spend on petrol a day, week and month at today's EPRA price? Enter your daily distance and see the cost per day and per kilometre.",
    path: "/boda-boda-fuel-cost",
  });
}

export default async function Page({ searchParams }: { searchParams?: { town?: string } }) {
  return (
    <VehicleCalcPage
      requestedTown={searchParams?.town}
      path="/boda-boda-fuel-cost"
      heading="Boda boda fuel cost calculator"
      intro="See what a boda boda or tuk-tuk spends on petrol each day, week and month at the official pump price, and what each kilometre costs you in fuel."
      presets={[
        { id: "boda", label: "Boda boda (125 to 150cc)", fuel: "petrol", kmPerLitre: 40, kmPerDay: 90 },
        { id: "tuk", label: "Tuk-tuk", fuel: "petrol", kmPerLitre: 25, kmPerDay: 100 },
      ]}
      notes={[
        "Consumption figures are typical estimates. Engine size, load and riding style change them, so enter your own if you know it.",
        "Uses the EPRA maximum Super Petrol price. Many stations sell slightly below it.",
        "Knowing your fuel cost per kilometre helps you check that a fare covers fuel with room to spare.",
      ]}
      shareText="What does a boda boda spend on petrol a day at today's prices? Work it out here:"
    />
  );
}
