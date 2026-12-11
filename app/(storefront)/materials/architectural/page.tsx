import type { Metadata } from "next";
import { MaterialJsonLd, MaterialLinePage, type MaterialLineData } from "@/components/materials/pages";
import { MaterialInquiryForm } from "@/components/materials/inquiry-form";
import { MaterialsViewEvent } from "@/components/materials/analytics";
import { getProducts, getPublicSettings } from "@/lib/storefront";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Petrified Wood & Agate Slabs for Interiors | RENDI VIRGO",
  description:
    "Palm root, petrified wood and agate slabs, objects and statement pieces for interiors, villas and hospitality. Designer sample boxes and project quotations.",
  alternates: { canonical: "/materials/architectural" },
  openGraph: {
    title: "Petrified Wood & Agate Slabs for Interiors | RENDI VIRGO",
    description: "Indonesian stone for interiors, villas and hospitality. Sample boxes and project quotations.",
    url: absoluteUrl("/materials/architectural"),
    type: "website",
    siteName: "RENDI VIRGO",
    locale: "en_GB",
    images: ["/images/rendi-virgo-og.jpg"],
  },
};

export default async function ArchitecturalPage() {
  const [slab, { store }] = await Promise.all([
    getProducts({ category: "slab", pageSize: 1, sort: "featured" }),
    getPublicSettings(),
  ]);

  const heroImage = slab.products[0]?.images[0]
    ? { src: slab.products[0].images[0], alt: slab.products[0].name }
    : { src: "/images/wholesale/rough-materials-banner.png", alt: "Rough Indonesian stone in the studio" };

  const data: MaterialLineData = {
    eyebrow: "MATERIALS · ARCHITECTURAL & INTERIOR",
    title: "Indonesian stone for spaces.",
    lede: "Palm root, petrified wood and agate from across Indonesia, cut and finished for interiors, villas and hospitality. Hold the samples before you specify.",
    note: "Sizes, finishes and quantities are confirmed per project.",
    heroImage,
    heroCaption: ["MATERIAL", "INDONESIAN AGATE SLAB"],
    primaryCta: { label: "Request a designer sample box", href: "#inquiry" },
    secondaryCta: null,
    whoTitle: "For spaces that need a material story.",
    whoIntro: "The line is built around sample-first specification, so the material is approved before it is ordered.",
    who: [
      {
        eyebrow: "INTERIOR DESIGNERS",
        title: "Residential projects",
        body: "Objects, surfaces and accent pieces specified from a sample box, with origin notes for your client presentation.",
      },
      {
        eyebrow: "VILLAS & HOSPITALITY",
        title: "Rooms with a sense of place",
        body: "Statement pieces and surfaces for villas, hotels and retreats, quoted and crated per project.",
      },
      {
        eyebrow: "FURNITURE & DÉCOR STORES",
        title: "Small production runs",
        body: "Repeatable objects and tops in a chosen material, finished to the standard your customers expect.",
      },
    ],
    specTitle: "What can be made.",
    specIntro: "Three levels, offered at different stages. Each one starts with a sample and a written specification.",
    specColumns: ["Format", "Finish", "Size", "Thickness", "Status"],
    specRows: [
      { format: "Objects & accents", shape: "Polished or honed", size: "To your brief", thickness: "Confirmed per project", status: "Available" },
      { format: "Slabs & tables", shape: "Polished, honed or natural edge", size: "Confirmed per project", thickness: "Confirmed per project", status: "By request" },
      { format: "Backlit panels", shape: "Resin-laminated", size: "Confirmed per project", thickness: "Confirmed per project", status: "In development", pending: true },
    ],
    materialsTitle: "Materials for interiors.",
    materialsIntro: "Every material is shown as a sample before it is specified. Translucency and finish are confirmed on the sample.",
    materials: [
      { name: "Petrified wood", origin: "West Java · Sumatra", note: "Fossil wood with linear grain and warm colour, cut along or across the log.", href: "/search?q=petrified" },
      { name: "Palm root", origin: "West Java", note: "Dense root structure with strong figure, suited to statement objects and tops.", href: "/search?q=palm%20root" },
      { name: "Fossil coral", origin: "Sulawesi · Java", note: "Floral structure and soft translucency in larger pieces.", href: "/shop?stone=FOSSIL" },
      { name: "Agate & jasper", origin: "Sumatra · Banten", note: "Layered or opaque stone for accents, inlay and smaller surfaces.", href: "/shop?stone=AGATE", image: null },
    ],
    processTitle: "From sample box to site.",
    processNote: "Production begins only after the sample, specification and quotation are approved.",
    process: ["Sample box", "Specification", "Production", "Crating & delivery"],
    kit: {
      eyebrow: "DESIGNER SAMPLE BOX",
      title: "Specify from the material, not a screen.",
      body: "A labelled box of small pieces from the materials you are considering, with origin, finish and backlit notes. We confirm the contents with you before it ships.",
      note: "Sample boxes are prepared for active projects. Contents, timing and shipping are confirmed per request.",
    },
    faqTitle: "Before you specify.",
    faq: [
      { question: "What is the largest piece you can supply?", answer: "It depends on the material and the finish. Send the dimensions and we will confirm what is possible for the project." },
      { question: "Which finishes are available?", answer: "Polished, honed and natural edge are the starting points. The final finish is agreed on a sample before production." },
      { question: "Can the stone be backlit?", answer: "Some materials are translucent and are being tested with resin and glass lamination. We confirm transmission on a sample before specifying a panel." },
      { question: "Do you install?", answer: "We supply the material with installation guidance. Installation is handled by your project contractor." },
      { question: "How is it shipped?", answer: "Domestic projects are quoted with crating and delivery. Export shipments are quoted with the required documentation and packaging." },
      { question: "How do I care for it?", answer: "Sealed stone is wiped with a soft, damp cloth. We provide care notes with each project specification." },
    ],
    closing: {
      title: "Send the room, the dimensions and the date.",
      body: "Share the project, the material direction and the timeline. We will reply with the sample options and what needs to be confirmed on site.",
      note: "No payment is taken through the request form. A written quotation comes before production.",
    },
  };

  const digits = store.whatsapp.replace(/[^0-9]/g, "");
  const whatsappHref = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent("Hello RENDI VIRGO, I would like to request a designer sample box for an interior project.")}`
    : null;

  return (
    <>
      <MaterialsViewEvent line="architectural" />
      <MaterialJsonLd data={data} url={absoluteUrl("/materials/architectural")} />
      <MaterialLinePage data={data} whatsappHref={whatsappHref} line="architectural" inquiry={<MaterialInquiryForm line="Architectural" />} />
    </>
  );
}
