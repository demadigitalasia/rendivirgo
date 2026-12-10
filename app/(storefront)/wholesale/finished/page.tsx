import type { Metadata } from "next";
import { Suspense } from "react";
import { WholesaleStore } from "@/components/wholesale-store";
import { absoluteUrl } from "@/lib/seo";
import { getPublicWholesaleCatalog } from "@/lib/storefront";

const title = "Wholesale Indonesian Agate & Jasper Cabochons | RENDI VIRGO";
const description = "Browse polished Indonesian stones available wholesale. Approved trade accounts see prices and order online.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/wholesale/finished" } };

const PUBLIC_FILTERS = ["page", "pageSize", "search", "category", "stoneType", "origin", "availability", "sort"];

export default async function FinishedWholesalePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const requested = await searchParams;
  const query = new URLSearchParams({ pageSize: "24" });
  for (const key of PUBLIC_FILTERS) {
    const value = requested[key];
    if (typeof value !== "string" || !value || (key === "sort" && value.startsWith("price-"))) continue;
    query.set(key, value);
  }
  const catalog = await getPublicWholesaleCatalog(query);
  const itemList = catalog?.items.length ? {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: catalog.items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, image: item.imageUrl ? absoluteUrl(item.imageUrl) : undefined })),
  } : null;
  return (
    <>
      {itemList ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, "\\u003c") }} /> : null}
      <Suspense fallback={<div className="page-container section" style={{ minHeight: 520 }} />}><WholesaleStore initialCatalog={catalog} /></Suspense>
    </>
  );
}
