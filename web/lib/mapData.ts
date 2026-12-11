import coords from "@/lib/townCoords.json";
import { slugifyTown, type PriceRecord } from "@/lib/api";
import type { MapTown } from "@/components/TownPriceMap";

// Town coordinates are looked up once from OpenStreetMap and stored in the
// repo (lib/townCoords.json). Towns without coordinates are left off the map.
const COORDS = coords as unknown as Record<string, [number, number]>;

export function toMapTowns(latest: PriceRecord[]): MapTown[] {
  return latest.flatMap((r) => {
    const c = COORDS[r.town];
    if (!c) return [];
    return [{
      town: r.town,
      slug: slugifyTown(r.town),
      lat: c[0],
      lng: c[1],
      super_petrol: r.super_petrol,
      diesel: r.diesel,
      kerosene: r.kerosene,
    }];
  });
}
