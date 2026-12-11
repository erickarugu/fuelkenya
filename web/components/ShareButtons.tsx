"use client";

import { useEffect, useState } from "react";

// WhatsApp first: in Kenya that is where price news actually travels.
export default function ShareButtons({ text, url, label = "Share" }: { text: string; url: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  useEffect(() => setCanNativeShare(typeof navigator !== "undefined" && "share" in navigator), []);

  const wa = `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
  const x = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  const btn =
    "inline-flex items-center gap-1.5 rounded-md border border-black/[0.1] px-3 py-1.5 text-sm text-stone-700 transition-colors hover:border-black/[0.25] hover:text-stone-900 dark:border-white/[0.12] dark:text-stone-300 dark:hover:border-white/30 dark:hover:text-white";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-stone-500">{label}:</span>
      <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btn} border-emerald-700/30 text-emerald-800 dark:text-emerald-400`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.15c-.24.68-1.42 1.3-1.95 1.34-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.92-4.66-4.1-.13-.18-1.11-1.48-1.11-2.82s.71-2 .96-2.27c.24-.27.53-.34.71-.34l.51.01c.16.01.38-.06.6.46.23.54.77 1.87.84 2.01.07.13.11.29.02.47-.09.18-.13.29-.27.45-.13.16-.28.35-.4.47-.13.13-.27.28-.12.55.16.27.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.27.13.43.11.58-.07.16-.18.67-.78.85-1.05.18-.27.36-.22.6-.13.25.09 1.57.74 1.84.88.27.13.45.2.51.31.07.11.07.65-.17 1.32z" />
        </svg>
        WhatsApp
      </a>
      <a href={x} target="_blank" rel="noopener noreferrer" className={btn}>X</a>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          } catch { /* clipboard blocked: nothing to do */ }
        }}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
      {canNativeShare && (
        <button type="button" className={`${btn} sm:hidden`} onClick={() => navigator.share({ text, url }).catch(() => {})}>
          More
        </button>
      )}
    </div>
  );
}
