"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics/actions";

export default function PageViewTracker() {
  const path = usePathname();
  useEffect(() => {
    void trackEvent("view", path, null);
  }, [path]);
  return null;
}
