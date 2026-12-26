"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

const INTERNAL_REFERRER_TOKEN = "__internal__";
const COLLECTOR_ENDPOINT = "/api/analytics/pageview";

export function PageViewTracker({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const lastTrackedPathRef = useRef<string | null>(null);
  const hasTrackedOnceRef = useRef(false);

  useEffect(() => {
    if (!pathname) return;
    if (lastTrackedPathRef.current === pathname) return;

    const referrer = hasTrackedOnceRef.current
      ? INTERNAL_REFERRER_TOKEN
      : document.referrer || "";

    lastTrackedPathRef.current = pathname;
    hasTrackedOnceRef.current = true;

    const payload = JSON.stringify({
      path: pathname,
      locale,
      referrer,
    });

    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.sendBeacon === "function"
      ) {
        const blob = new Blob([payload], { type: "application/json" });
        const queued = navigator.sendBeacon(COLLECTOR_ENDPOINT, blob);
        if (queued) return;
      }

      void fetch(COLLECTOR_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
        credentials: "same-origin",
      }).catch(() => {
        // Ignore network errors silently
      });
    } catch {
      // Never break user navigation for analytics
    }
  }, [pathname, locale]);

  return null;
}
