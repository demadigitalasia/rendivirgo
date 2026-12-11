import type { Metadata } from "next";
import { MaterialsHub } from "@/components/materials/pages";
import { MaterialsViewEvent } from "@/components/materials/analytics";
import { getProducts, getPublicSettings } from "@/lib/storefront";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Materials for Makers & Designers | RENDI VIRGO",
  description:
    "Indonesian stone cut for watch dials, knife scales, inlay and interiors. Sample kits, small batches and documented origin from our own lapidary studio.",
  alternates: { canonical: "/materials" },
  openGraph: {
    title: "Materials for Makers & Designers | RENDI VIRGO",
    description: "Indonesian stone cut to your specification, sampled before you commit.",
    url: absoluteUrl("/materials"),
    type: "website",
    siteName: "RENDI VIRGO",
    locale: "en_GB",
    images: ["/images/rendi-virgo-og.jpg"],
  },
};

export default async function MaterialsPage() {
  const [slabs, { store }] = await Promise.all([
    getProducts({ category: "slab", pageSize: 1, sort: "featured" }),
    getPublicSettings(),
  ]);

  const dial = { src: "/images/rendi-virgo-hero-stones.webp", alt: "Polished green Indonesian cabochons resting on volcanic rock" };
  const architectural = slabs.products[0]?.images[0]
    ? { src: slabs.products[0].images[0], alt: slabs.products[0].name }
    : { src: "/images/wholesale/rough-materials-banner.png", alt: "Rough Indonesian stone in the studio" };

  const digits = store.whatsapp.replace(/[^0-9]/g, "");
  const whatsappHref = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent("Hello RENDI VIRGO, I would like to ask about cut stone for a project.")}`
    : null;

  return <><MaterialsViewEvent line="materials" /><MaterialsHub dial={dial} architectural={architectural} whatsappHref={whatsappHref} /></>;
}
