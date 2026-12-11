// Wording helpers for page titles and search snippets.

/** "Dec 2026": the month a searcher is in now (Nairobi time), not the cycle's start month. */
export function searchMonth(now = new Date()) {
  return now.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "Africa/Nairobi" });
}

/**
 * How a price moved, without the price itself: "unchanged", "up KSh 2.10",
 * "down KSh 1.50". Putting the full price in a snippet answers the search on
 * Google, so nobody clicks through.
 */
export function changeWords(current: number, previous: number | null) {
  if (previous === null) return "listed";
  const d = Number((current - previous).toFixed(2));
  if (d === 0) return "unchanged";
  return `${d > 0 ? "up" : "down"} KSh ${Math.abs(d).toFixed(2)}`;
}

/**
 * Metadata for one page: title, description, canonical URL and a matching
 * share preview. Pages that set only a title would otherwise inherit the
 * homepage's og:url and og:title, so links shared on WhatsApp showed the
 * wrong page.
 */
export function pageMeta({ title, description, path, type = "website" }: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
}) {
  const url = `https://fuelkenya.com${path === "/" ? "" : path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type, siteName: "FuelKenya", locale: "en_KE" },
    twitter: { card: "summary_large_image" as const, title, description },
  };
}
