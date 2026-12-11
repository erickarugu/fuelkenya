"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navLink = "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white";

const LINKS: { href: string; label: string; external?: boolean }[] = [
  { href: "/", label: "Today's prices" },
  { href: "/towns", label: "Towns" },
  { href: "/map", label: "Map" },
  { href: "/epra-review", label: "Monthly reviews" },
  { href: "/fuel-cost-calculator", label: "Calculator" },
  { href: "/data", label: "Data" },
  { href: "https://docs.fuelkenya.com", label: "API", external: true },
  { href: "/about", label: "About" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the phone menu after navigating, and with the Escape key.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.08] bg-white/90 backdrop-blur-xl dark:border-white/[0.07] dark:bg-black/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <img src="/kenya-fuel-logo.png" alt="" className="h-7 w-7 shrink-0 rounded-md" />
          <span className="text-base font-semibold tracking-tight text-stone-900 dark:text-white">FuelKenya</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-5 text-sm lg:flex">
          {LINKS.slice(1).map((l) =>
            l.external ? (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={navLink}>{l.label}</a>
            ) : (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className={pathname === l.href ? "font-medium text-stone-900 dark:text-white" : navLink}
              >
                {l.label}
              </Link>
            )
          )}
          <Link href="/#alerts" className="rounded-md bg-emerald-700 px-3 py-1.5 font-medium text-white transition-colors hover:bg-emerald-800">
            Get alerts
          </Link>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/#alerts" className="rounded-md bg-emerald-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-800">
            Get alerts
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-black/[0.1] text-stone-700 dark:border-white/[0.12] dark:text-stone-200"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-black/[0.08] px-4 pb-4 pt-2 dark:border-white/[0.07] lg:hidden">
          <ul className="flex flex-col">
            {LINKS.map((l) => (
              <li key={l.href}>
                {l.external ? (
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="block border-b border-black/[0.05] py-3 text-base text-stone-700 dark:border-white/[0.05] dark:text-stone-300">
                    {l.label}
                  </a>
                ) : (
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className={`block border-b border-black/[0.05] py-3 text-base dark:border-white/[0.05] ${
                      pathname === l.href ? "font-semibold text-emerald-800 dark:text-emerald-400" : "text-stone-700 dark:text-stone-300"
                    }`}
                  >
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
