import type { Metadata } from "next";
import { VehicleCalcPage } from "@/lib/vehicleCalcPage";
import { pageMeta, searchMonth } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    title: `Matatu Fuel Cost Calculator (${searchMonth()})`,
    description:
      "How much does a matatu spend on diesel a day, week and month at today's EPRA price? Pick a 14-seater or 33-seater, enter your route distance and see the cost.",
    path: "/matatu-fuel-cost",
  });
}

export default async function Page({ searchParams }: { searchParams?: { town?: string } }) {
  return (
    <VehicleCalcPage
      requestedTown={searchParams?.town}
      path="/matatu-fuel-cost"
      heading="Matatu fuel cost calculator"
      intro="See what a matatu spends on diesel each day, week and month at the official pump price. Adjust the distance and consumption to match your vehicle and route."
      presets={[
        { id: "14", label: "14-seater", fuel: "diesel", kmPerLitre: 9, kmPerDay: 200 },
        { id: "25", label: "25-seater", fuel: "diesel", kmPerLitre: 6.5, kmPerDay: 200 },
        { id: "33", label: "33-seater", fuel: "diesel", kmPerLitre: 5, kmPerDay: 220 },
      ]}
      notes={[
        "Consumption figures are typical estimates. Traffic, load and the vehicle's condition change them a lot, so enter your own if you know it.",
        "Uses the EPRA maximum diesel price. Many stations sell slightly below it.",
      ]}
      shareText="What does a matatu spend on diesel a day at today's prices? Work it out here:"
    />
  );
}
