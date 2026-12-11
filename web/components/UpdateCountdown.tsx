"use client";

import { useEpraCycle } from "@/lib/useEpraCycle";

// A quiet one-line note about the next EPRA review. Prices change once a
// month, so this shows days only: no ticking seconds, no urgency colours.
export default function UpdateCountdown({ latestValidFrom }: { latestValidFrom?: string | null }) {
  // null until mounted, so the cached HTML always matches the first render.
  const cycle = useEpraCycle(latestValidFrom);

  let message: string;
  let tone = "border-black/[0.09] bg-white dark:border-white/[0.08] dark:bg-white/[0.03]";

  if (!cycle) {
    message = "EPRA reviews pump prices on the 14th of every month.";
  } else if (cycle.isLive) {
    message = "New EPRA prices for this cycle are now shown below.";
    tone = "border-emerald-600/25 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/[0.06]";
  } else if (cycle.isReviewDay) {
    message = "EPRA review day: new prices are usually published around 5 PM. This page updates soon after.";
    tone = "border-amber-600/25 bg-amber-50 dark:border-amber-500/20 dark:bg-amber-500/[0.06]";
  } else {
    const reviewDate = cycle.target.toLocaleDateString("en-GB", {
      day: "numeric", month: "long", timeZone: "Africa/Nairobi"
    });
    const d = cycle.countdown.days;
    const when = d === 0 ? "today" : d === 1 ? "tomorrow" : `in ${d} days`;
    message = `Next EPRA price review: ${reviewDate} (${when}). Current prices apply until then.`;
  }

  return (
    <div className={`flex items-start gap-3 rounded-xl border px-5 py-4 ${tone}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0 text-stone-500" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
      <p className="text-sm text-stone-700 dark:text-stone-300">{message}</p>
    </div>
  );
}
