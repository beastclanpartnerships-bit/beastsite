"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics/actions";

type Props = {
  href: string;
  item: string; // contoh: "event:<id>" atau "merch:<id>"
  external?: boolean;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
};

export default function TrackedLink({ href, item, external, className, ariaLabel, children }: Props) {
  const path = usePathname();
  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      onClick={() => void trackEvent("click", path, item)}
    >
      {children}
    </a>
  );
}
