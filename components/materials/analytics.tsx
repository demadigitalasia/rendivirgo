"use client";

import { useEffect, type ReactNode } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** GA4: a material line or the materials hub was opened. */
export function MaterialsViewEvent({ line }: { line: string }) {
  useEffect(() => {
    window.gtag?.("event", "view_line", { line });
  }, [line]);
  return null;
}

/** GA4: someone used the WhatsApp route instead of the form. */
export function TrackedWhatsAppLink({ href, className, line, children }: {
  href: string;
  className?: string;
  line: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      target="_blank"
      rel="noreferrer noopener"
      onClick={() => window.gtag?.("event", "click_whatsapp", { page: window.location.pathname, line })}
    >
      {children}
    </a>
  );
}
