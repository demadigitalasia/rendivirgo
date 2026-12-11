declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

type AnalyticsItem = { item_id: string; item_name: string; price: number; quantity: number };

export function toAnalyticsItem(line: { id: string; sku?: string; name: string; price: number }, quantity: number): AnalyticsItem {
  return { item_id: line.sku || line.id, item_name: line.name, price: line.price, quantity };
}

/** Sends a GA4 event, queueing it when the Google tag has not loaded yet. */
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  if (!window.gtag) {
    const queue = (window.dataLayer ??= []);
    window.gtag = function gtag() {
      // The Google tag reads the arguments object itself, not an array copy.
      queue.push(arguments);
    };
  }
  window.gtag("event", name, params);
}
