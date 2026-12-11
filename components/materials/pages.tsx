import Image from "next/image";
import { LocalizedLink as Link } from "@/components/localized-link";
import type { ReactNode } from "react";
import { TrackedWhatsAppLink } from "./analytics";

export type MaterialImage = { src: string; alt: string };

export type MaterialCard = {
  name: string;
  origin: string;
  note: string;
  href: string;
  image?: string | null;
};

export type MaterialMember = { eyebrow: string; title: string; body: string };

export type MaterialSpecRow = { format: string; shape: string; size: string; thickness: string; status: string; pending?: boolean };
export type MaterialFaq = { question: string; answer: string };

export type MaterialLineData = {
  eyebrow: string;
  title: string;
  lede: string;
  note: string;
  heroImage: MaterialImage;
  heroCaption: [string, string];
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string } | null;
  whoTitle: string;
  whoIntro: string;
  who: MaterialMember[];
  specTitle: string;
  specIntro: string;
  specColumns: [string, string, string, string, string];
  specRows: MaterialSpecRow[];
  materialsTitle: string;
  materialsIntro: string;
  materials: MaterialCard[];
  processTitle: string;
  processNote: string;
  process: string[];
  kit: { eyebrow: string; title: string; body: string; note: string };
  faqTitle: string;
  faq: MaterialFaq[];
  closing: { title: string; body: string; note: string };
};

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

export function MaterialsHub({ dial, architectural, whatsappHref }: {
  dial: MaterialImage;
  architectural: MaterialImage;
  whatsappHref: string | null;
}) {
  return (
    <div className="lapidary-page materials-page">
      <section className="page-container materials-hub-hero">
        <p className="lapidary-eyebrow">MATERIALS · RENDI VIRGO</p>
        <h1>Materials for makers &amp; designers.</h1>
        <p className="lapidary-lede">
          Beyond the collection, we cut Indonesian stone to your specification. Two lines, one studio, and the same
          documented origin as every piece in the shop.
        </p>
        <p className="materials-hub-hero__note">
          Sample kits are prepared before you commit. Sizes, finishes and minimums are confirmed per request.
        </p>
      </section>

      <section className="page-container wholesale-paths__grid materials-hub-grid" aria-label="Material lines">
        <Link href="/materials/dial-precision" className="wholesale-path-card">
          <div className="wholesale-path-card__image">
            <img src={dial.src} alt={dial.alt} />
            <span>01 / DIAL &amp; PRECISION</span>
          </div>
          <div className="wholesale-path-card__body">
            <p className="eyebrow">For watchmakers, knifemakers &amp; jewellers</p>
            <h2>Dial &amp; Precision</h2>
            <p>
              Thin, calibrated slices of Indonesian agate, jasper and petrified wood, cut in our studio for dials,
              scales and inlay.
            </p>
            <div className="wholesale-path-card__facts"><span>Sample kits</span><span>Small batches</span></div>
            <strong>Explore dial &amp; precision<Arrow /></strong>
          </div>
        </Link>
        <Link href="/materials/architectural" className="wholesale-path-card">
          <div className="wholesale-path-card__image">
            <img src={architectural.src} alt={architectural.alt} />
            <span>02 / ARCHITECTURAL &amp; INTERIOR</span>
          </div>
          <div className="wholesale-path-card__body">
            <p className="eyebrow">For interior designers, villas &amp; hotels</p>
            <h2>Architectural &amp; Interior</h2>
            <p>
              Slabs, objects and statement pieces in palm root, petrified wood and agate, sampled before you specify.
            </p>
            <div className="wholesale-path-card__facts"><span>Designer sample box</span><span>Made to order</span></div>
            <strong>Explore architectural<Arrow /></strong>
          </div>
        </Link>
      </section>

      <section className="page-container materials-crosslink">
        <div>
          <p className="lapidary-eyebrow">ALREADY HAVE A BRIEF?</p>
          <h2>Tell us the stone and the shape.</h2>
          <p>
            Custom cutting is handled by the same studio. If you already know the material, dimensions or finish,
            send the brief and we will confirm what is possible.
          </p>
        </div>
        <div className="materials-crosslink__actions">
          <Link className="lapidary-button" href="/lapidary/custom-order">Start a custom request<Arrow /></Link>
          {whatsappHref ? <TrackedWhatsAppLink className="materials-text-link" href={whatsappHref} line="materials">Talk to us on WhatsApp<Arrow /></TrackedWhatsAppLink> : null}
          <Link className="materials-text-link" href="/wholesale">Wholesale collection<Arrow /></Link>
        </div>
      </section>
    </div>
  );
}

function SectionHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="materials-section-heading">
      <div>
        <p className="lapidary-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {intro ? <p>{intro}</p> : null}
    </div>
  );
}

export function MaterialLinePage({ data, whatsappHref, line, inquiry }: { data: MaterialLineData; whatsappHref: string | null; line: string; inquiry: ReactNode }) {
  return (
    <div className="lapidary-page materials-page">
      <section className="page-container lapidary-hero materials-hero">
        <div className="lapidary-hero__copy">
          <p className="lapidary-eyebrow">{data.eyebrow}</p>
          <h1>{data.title}</h1>
          <p className="lapidary-lede">{data.lede}</p>
          <div className="materials-hero__actions">
            <Link className="lapidary-button" href={data.primaryCta.href}>{data.primaryCta.label}<Arrow /></Link>
            {data.secondaryCta ? <Link className="materials-text-link materials-text-link--light" href={data.secondaryCta.href}>{data.secondaryCta.label}<Arrow /></Link> : null}
          </div>
          <p className="lapidary-hero__note">{data.note}</p>
        </div>
        <figure className="lapidary-hero__visual">
          <Image className="lapidary-hero__image" src={data.heroImage.src} alt={data.heroImage.alt} fill sizes="(max-width: 900px) 100vw, 55vw" preload />
          <figcaption><span>{data.heroCaption[0]}</span>{data.heroCaption[1]}</figcaption>
        </figure>
      </section>

      <section className="page-container materials-section">
        <SectionHeading eyebrow="WHO IT IS FOR" title={data.whoTitle} intro={data.whoIntro} />
        <div className="materials-people">
          {data.who.map((member, index) => (
            <article className="materials-person" key={member.title}>
              <span className="materials-person__index">{String(index + 1).padStart(2, "0")}</span>
              <p className="materials-person__eyebrow">{member.eyebrow}</p>
              <h3>{member.title}</h3>
              <p>{member.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="page-container materials-section">
        <SectionHeading eyebrow="FORMATS" title={data.specTitle} intro={data.specIntro} />
        <div className="materials-spec-wrap">
          <table className="materials-spec">
            <thead>
              <tr>{data.specColumns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr>
            </thead>
            <tbody>
              {data.specRows.map((row) => (
                <tr key={row.format}>
                  <th scope="row">{row.format}</th>
                  <td>{row.shape}</td>
                  <td>{row.size}</td>
                  <td>{row.thickness}</td>
                  <td><span className={`materials-status${row.pending ? " materials-status--pending" : ""}`}>{row.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="materials-fineprint">Nothing in this table is a published tolerance. Each format is confirmed after we review your drawing and the material.</p>
      </section>

      <section className="page-container materials-section">
        <SectionHeading eyebrow="MATERIAL" title={data.materialsTitle} intro={data.materialsIntro} />
        <div className="materials-grid">
          {data.materials.map((material) => (
            <Link className="materials-card" href={material.href} key={material.name}>
              <div className="materials-card__image">
                {material.image
                  ? <Image src={material.image} alt={material.name} fill sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 25vw" />
                  : <span className="materials-card__placeholder">{material.name}</span>}
              </div>
              <div className="materials-card__body">
                <h3>{material.name}</h3>
                <p className="materials-card__origin">{material.origin}</p>
                <p>{material.note}</p>
                <span className="materials-card__link">See the collection<Arrow /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="page-container lapidary-process materials-process">
        <p className="lapidary-eyebrow">HOW IT WORKS</p>
        <h2>{data.processTitle}</h2>
        <ol>{data.process.map((step, index) => <li key={step}><span>0{index + 1}</span>{step}</li>)}</ol>
        <p className="materials-process__note">{data.processNote}</p>
      </section>

      <section className="page-container materials-kit">
        <div>
          <p className="lapidary-eyebrow">{data.kit.eyebrow}</p>
          <h2>{data.kit.title}</h2>
          <p>{data.kit.body}</p>
          <p className="materials-kit__note">{data.kit.note}</p>
        </div>
        <div className="materials-kit__actions">
          <Link className="lapidary-button" href={data.primaryCta.href}>{data.primaryCta.label}<Arrow /></Link>
          {whatsappHref ? <TrackedWhatsAppLink className="materials-text-link materials-text-link--light" href={whatsappHref} line={line}>Talk to us on WhatsApp<Arrow /></TrackedWhatsAppLink> : null}
        </div>
      </section>

      <section className="page-container materials-section materials-faq-section">
        <SectionHeading eyebrow="QUESTIONS" title={data.faqTitle} />
        <div className="materials-faq">
          {data.faq.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {inquiry}

      <section className="page-container materials-closing">
        <div>
          <p className="lapidary-eyebrow">NEXT STEP</p>
          <h2>{data.closing.title}</h2>
          <p>{data.closing.body}</p>
        </div>
        <div className="materials-closing__actions">
          <Link className="lapidary-button" href={data.primaryCta.href}>{data.primaryCta.label}<Arrow /></Link>
          <Link className="materials-text-link" href="/contact">Ask a question<Arrow /></Link>
        </div>
        <p className="materials-closing__note">{data.closing.note}</p>
      </section>
    </div>
  );
}

export function MaterialJsonLd({ data, url }: { data: MaterialLineData; url: string }): ReactNode {
  const payload = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: data.title,
    serviceType: data.eyebrow.replace("MATERIALS · ", ""),
    description: data.lede,
    url,
    provider: { "@type": "Organization", name: "RENDI VIRGO", url: "https://rendivirgo.com" },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(payload).replace(/</g, "\\u003c") }} />;
}
