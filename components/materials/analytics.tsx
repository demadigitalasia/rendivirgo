"use client";

import { useEffect, type ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

/** GA4: a material line or the materials hub was opened. */
export function MaterialsViewEvent({ line }: { line: string }) {
  useEffect(() => {
    trackEvent("view_line", { line });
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
      onClick={() => trackEvent("click_whatsapp", { page: window.location.pathname, line })}
    >
      {children}
    </a>
  );
}
