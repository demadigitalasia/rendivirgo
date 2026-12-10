import type { Metadata } from "next";
import { MaterialJsonLd, MaterialLinePage, type MaterialLineData } from "@/components/materials/pages";
import { MaterialInquiryForm } from "@/components/materials/inquiry-form";
import { MaterialsViewEvent } from "@/components/materials/analytics";
import { getProducts, getPublicSettings } from "@/lib/storefront";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Stone Dial Blanks & Precision-Cut Agate | RENDI VIRGO",
  description:
    "Thin, calibrated Indonesian agate, jasper and petrified wood for watch dials, knife scales and inlay. Small batches, sample kits available.",
  alternates: { canonical: "/materials/dial-precision" },
  openGraph: {
    title: "Stone Dial Blanks & Precision-Cut Agate | RENDI VIRGO",
    description: "Thin, calibrated Indonesian stone for dials, scales and inlay. Sample kits available.",
    url: absoluteUrl("/materials/dial-precision"),
    type: "website",
    siteName: "RENDI VIRGO",
    locale: "en_GB",
    images: ["/images/rendi-virgo-og.jpg"],
  },
};

export default async function DialPrecisionPage() {
  const [agate, jasper, fossil, palm, { store }] = await Promise.all([
    getProducts({ category: "cabochons", stoneType: "AGATE", pageSize: 1, sort: "featured" }),
    getProducts({ category: "cabochons", stoneType: "JASPER", pageSize: 1, sort: "featured" }),
    getProducts({ category: "cabochons", stoneType: "FOSSIL", pageSize: 1, sort: "featured" }),
    getProducts({ category: "cabochons", search: "palm root", pageSize: 1, sort: "featured" }),
    getPublicSettings(),
  ]);

  const heroImage = {
    src: "/images/lapidary/lapidary-bench-polishing.webp",
    alt: "An artisan polishing a stone cabochon at the lapidary wheel",
  };

  const data: MaterialLineData = {
    eyebrow: "MATERIALS · DIAL & PRECISION",
    title: "Stone, cut to size.",
    lede: "Thin, calibrated slices of Indonesian agate, jasper and petrified wood, cut in our own lapidary studio for watch dials, knife scales and inlay. Small batches, documented origin, sampled before you commit.",
    note: "Sizes, thickness and minimums are confirmed per request.",
    heroImage,
    heroCaption: ["PROCESS", "CUT AND FINISHED IN STUDIO"],
    primaryCta: { label: "Request a sample kit", href: "#inquiry" },
    secondaryCta: { label: "Start a custom request", href: "/lapidary/custom-order" },
    whoTitle: "Built for small, precise runs.",
    whoIntro: "The line is designed for makers who need a repeatable format, not a single display piece.",
    who: [
      {
        eyebrow: "WATCH BRANDS & DIALMAKERS",
        title: "Dials and inlay",
        body: "Stone wafers for prototypes, small runs and one-off dials, cut to the format your dialmaker works with.",
      },
      {
        eyebrow: "KNIFEMAKERS & MAKERS",
        title: "Scales and handles",
        body: "Matched pairs cut from one block where possible, with the grain aligned across the pair.",
      },
      {
        eyebrow: "JEWELLERS & STUDIOS",
        title: "Inlay and components",
        body: "Small blanks for inlay, cufflinks and components, with documented origin for your own records.",
      },
    ],
    specTitle: "What we cut.",
    specIntro: "Formats are reviewed against the material before we quote. The table shows what we can discuss today.",
    specColumns: ["Format", "Shape", "Size", "Thickness", "Status"],
    specRows: [
      { format: "Blank", shape: "Round or square", size: "Confirmed per request", thickness: "Confirmed per request", status: "Sample on request" },
      { format: "Knife scales", shape: "Matched pair", size: "To your drawing", thickness: "Confirmed per request", status: "Sample on request" },
      { format: "Dial wafer", shape: "Round", size: "Confirmed per request", thickness: "Confirmed per request", status: "In development", pending: true },
    ],
    materialsTitle: "Materials we work with.",
    materialsIntro: "Start from the material, or tell us the look you need and we will suggest a match.",
    materials: [
      { name: "Indonesian agate", origin: "Sumatra · West Java", note: "Dense, layered patterns that stay readable at dial scale.", href: "/shop?stone=AGATE", image: agate.products[0]?.images[0] },
      { name: "Picture jasper", origin: "Banten · West Java", note: "Opaque and stable, suited to scales, inlay and components.", href: "/shop?stone=JASPER", image: jasper.products[0]?.images[0] },
      { name: "Fossil coral", origin: "Sulawesi · Java", note: "Floral structure that works best in larger inlay and objects.", href: "/shop?stone=FOSSIL", image: fossil.products[0]?.images[0] },
      { name: "Palm root & petrified wood", origin: "West Java · Sumatra", note: "Linear grain and warm tone, cut along or across the grain.", href: "/search?q=palm%20root", image: palm.products[0]?.images[0] },
    ],
    processTitle: "A short, documented process.",
    processNote: "Every step is confirmed in writing before the next one starts.",
    process: ["Brief & drawing", "Sample", "Batch", "Packing & shipping"],
    kit: {
      eyebrow: "SAMPLE KIT",
      title: "Hold the material before you commit.",
      body: "A small set of calibrated slices from the materials you are considering, labelled with origin and grade notes. We cut kits in the studio and confirm the contents with you first.",
      note: "Kits are prepared for qualified studios. Contents, timing and shipping are confirmed per request.",
    },
    faqTitle: "Before you send a brief.",
    faq: [
      { question: "What sizes and thicknesses can you cut?", answer: "We cut to your drawing. Sizes and thickness are confirmed per request after we review the brief; we do not publish fixed tolerances until the studio has tested them." },
      { question: "Do you supply finished dials?", answer: "No. We supply the stone. Dial plates, adhesive and setting are handled by your dialmaker." },
      { question: "What is the minimum order?", answer: "Minimums depend on the material and format, and are confirmed with your quotation. Small batches are possible." },
      { question: "How consistent is colour between pieces?", answer: "Natural stone varies. We grade pieces by tone and pattern, and can cut a set from one block when you need a closer match." },
      { question: "How long does a sample take?", answer: "Timing depends on the material and the format. We confirm a date when we receive your brief." },
      { question: "How do you ship, and who pays import duties?", answer: "Parcels are shipped with tracked couriers. Import duties and taxes are the buyer's responsibility under the destination country's rules." },
    ],
    closing: {
      title: "Tell us the format, the size and the date.",
      body: "Send your drawing or a reference. We will reply with what we can cut, what we need to test, and the next step.",
      note: "No payment is taken through the request form. A written quote comes before any work begins.",
    },
  };

  const digits = store.whatsapp.replace(/[^0-9]/g, "");
  const whatsappHref = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent("Hello RENDI VIRGO, I would like to request a stone sample kit for dial or inlay work.")}`
    : null;

  return (
    <>
      <MaterialsViewEvent line="dial-precision" />
      <MaterialJsonLd data={data} url={absoluteUrl("/materials/dial-precision")} />
      <MaterialLinePage data={data} whatsappHref={whatsappHref} line="dial-precision" inquiry={<MaterialInquiryForm line="DialPrecision" />} />
    </>
  );
}
