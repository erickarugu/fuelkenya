"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Thin bar across the top of the window while a new page loads. It starts on
// any click on an internal link, creeps towards 90%, and completes once the
// URL actually changes. A safety timeout hides it if navigation never happens.
export default function NavProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  // URL changed: finish the bar, then fade it out.
  useEffect(() => {
    setProgress((p) => {
      if (p === null) return null;
      clear();
      timers.current.push(window.setTimeout(() => setProgress(null), 250));
      return 100;
    });
  }, [pathname, searchParams]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page, or only a #hash jump: nothing to load.
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      clear();
      setProgress(10);
      let p = 10;
      const tick = () => {
        p = p + (90 - p) * 0.12;
        setProgress(p);
        timers.current.push(window.setTimeout(tick, 200));
      };
      timers.current.push(window.setTimeout(tick, 150));
      timers.current.push(window.setTimeout(() => { clear(); setProgress(null); }, 15000));
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clear();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px]"
      style={{ opacity: progress === null ? 0 : 1, transition: "opacity 200ms ease" }}
    >
      <div
        className="h-full bg-emerald-600 dark:bg-emerald-400"
        style={{ width: `${progress ?? 0}%`, transition: progress === null ? "none" : "width 200ms ease-out" }}
      />
    </div>
  );
}
