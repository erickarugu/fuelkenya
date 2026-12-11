"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import counties from "@/lib/kenyaCounties.json";
import { useEffect, useRef } from "react";
import type { MapTown, MapFuel } from "@/components/TownPriceMap";

const FUEL_LABEL: Record<MapFuel, string> = {
  super_petrol: "Super Petrol",
  diesel: "Diesel",
  kerosene: "Kerosene",
};

// Cheapest to dearest: green, amber, red. Price is the only thing colour means here.
// Big towns get a permanent price label; the rest show theirs on hover or tap.
// Phones get only a handful, so labels do not pile up on a narrow map.
const LABELLED_SMALL = new Set(["Nairobi", "Mombasa", "Kisumu", "Lodwar", "Garissa", "Mandera"]);
const LABELLED = new Set(["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Garissa", "Lodwar", "Mandera", "Moyale", "Malindi", "Kitale", "Nyeri", "Marsabit", "Wajir"]);

export function priceColor(t: number) {
  const stops = [
    [0, [5, 150, 105]],
    [0.5, [217, 119, 6]],
    [1, [220, 38, 38]],
  ] as const;
  const x = Math.min(Math.max(t, 0), 1);
  const i = x <= 0.5 ? 0 : 1;
  const [a, ca] = stops[i];
  const [b, cb] = stops[i + 1];
  const k = (x - a) / (b - a);
  const c = ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}

export default function TownPriceMapInner({
  towns, fuel, min, max, activeTown,
}: { towns: MapTown[]; fuel: MapFuel; min: number; max: number; activeTown?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!el.current || map.current) return;
    // No street-map tiles: just Kenya's 47 counties, drawn in the site's own
    // colours, so the price markers are the only thing that stands out.
    const bounds = L.latLngBounds([[-4.9, 33.8], [5.2, 42.0]]);
    const m = L.map(el.current, {
      scrollWheelZoom: false, // don't hijack page scrolling
      attributionControl: false,
      zoomSnap: 0.25,
      maxBounds: bounds.pad(0.15),
      minZoom: 5,
      maxZoom: 10,
    });
    const dark = document.documentElement.classList.contains("dark");
    L.geoJSON(counties as GeoJSON.FeatureCollection, {
      style: {
        color: dark ? "#3f3f46" : "#d6d3d1",
        weight: 1,
        fillColor: dark ? "#1c1c1f" : "#f5f5f4",
        fillOpacity: 1,
      },
      onEachFeature: (f, lyr) => {
        lyr.on("mouseover", () => (lyr as L.Path).setStyle({ fillColor: dark ? "#27272a" : "#e7e5e4" }));
        lyr.on("mouseout", () => (lyr as L.Path).setStyle({ fillColor: dark ? "#1c1c1f" : "#f5f5f4" }));
        lyr.bindTooltip(`${escapeHtml(String(f.properties?.name ?? ""))} County`, { sticky: true, className: "fk-county-tip" });
      },
    }).addTo(m);
    m.fitBounds(bounds);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => { m.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    const span = max - min || 1;
    const small = (el.current?.clientWidth ?? 800) < 600;
    const labels = small ? LABELLED_SMALL : LABELLED;
    // Draw dearest first so cheap towns sit on top where markers overlap.
    const sorted = [...towns].sort((a, b) => b[fuel] - a[fuel]);
    for (const t of sorted) {
      const price = t[fuel];
      const isActive = t.town === activeTown;
      const marker = L.circleMarker([t.lat, t.lng], {
        radius: isActive ? (small ? 7 : 9) : small ? 5 : 6.5,
        color: isActive ? "#111827" : "#ffffff",
        weight: isActive ? 2.5 : 1.5,
        fillColor: priceColor((price - min) / span),
        fillOpacity: 0.95,
      });
      const labelled = isActive || labels.has(t.town);
      marker.bindTooltip(
        labelled
          ? `<span class="fk-pin-town">${escapeHtml(t.town)}</span> ${price.toFixed(2)}`
          : `${escapeHtml(t.town)}: KSh ${price.toFixed(2)}`,
        labelled
          ? t.lng > 39.5
            ? { permanent: true, direction: "left", offset: [-8, 0], className: "fk-pin-label" }
            : { permanent: true, direction: "right", offset: [8, 0], className: "fk-pin-label" }
          : { direction: "top", offset: [0, -6] }
      );
      marker.bindPopup(
        `<div style="font-family:inherit;min-width:170px">
          <div style="font-weight:600;font-size:14px;margin-bottom:6px">${escapeHtml(t.town)}</div>
          <table style="font-size:13px;width:100%;border-collapse:collapse">
            <tr><td style="color:#57534e;padding:2px 0">Super Petrol</td><td style="text-align:right;font-weight:600">KSh ${t.super_petrol.toFixed(2)}</td></tr>
            <tr><td style="color:#57534e;padding:2px 0">Diesel</td><td style="text-align:right;font-weight:600">KSh ${t.diesel.toFixed(2)}</td></tr>
            <tr><td style="color:#57534e;padding:2px 0">Kerosene</td><td style="text-align:right;font-weight:600">KSh ${t.kerosene.toFixed(2)}</td></tr>
          </table>
          <a href="/town/${encodeURIComponent(t.slug)}" style="display:inline-block;margin-top:8px;color:#047857;font-weight:500">Price history for ${escapeHtml(t.town)}</a>
        </div>`
      );
      marker.addTo(g);
    }
  }, [towns, fuel, min, max, activeTown]);

  return (
    <div
      ref={el}
      role="region"
      aria-label={`Map of ${FUEL_LABEL[fuel]} prices by town`}
      className="fk-map w-full overflow-hidden rounded-xl border border-black/[0.09] dark:border-white/[0.08]"
      style={{ height: "100%", zIndex: 0 }}
    />
  );
}
