import Link from "@/components/localized-link";
import { ArrowIcon } from "@/components/icons";
import "./rough-materials.css";

const lines = [
  {
    href: "/materials/dial-precision",
    index: "01 / DIAL & PRECISION",
    eyebrow: "For watchmakers, knifemakers & jewellers",
    title: "Dial & Precision",
    body: "Thin, calibrated slices of Indonesian agate, jasper and petrified wood, cut in our studio for dials, scales and inlay.",
    facts: ["Sample kits", "Small batches"],
    action: "Explore dial & precision",
  },
  {
    href: "/materials/architectural",
    index: "02 / ARCHITECTURAL & INTERIOR",
    eyebrow: "For interior designers, villas & hotels",
    title: "Architectural & Interior",
    body: "Slabs, objects and statement pieces in palm root, petrified wood and agate, sampled before you specify.",
    facts: ["Designer sample box", "Made to order"],
    action: "Explore architectural",
  },
] as const;

export function HomeMaterials({ dialImage, architecturalImage }: { dialImage: string; architecturalImage: string }) {
  const images = [dialImage, architecturalImage];
  return (
    <section className="home-materials" aria-labelledby="home-materials-heading">
      <div className="page-container home-section">
        <div className="home-section-heading" data-home-reveal>
          <div>
            <div className="eyebrow">For makers &amp; designers</div>
            <h2 id="home-materials-heading">Materials for makers &amp; designers.</h2>
            <p>Beyond the collection, we cut Indonesian stone to your specification.</p>
          </div>
          <Link href="/materials" className="text-button">Explore materials<ArrowIcon /></Link>
        </div>
        <div className="wholesale-paths__grid home-materials__grid" data-home-stagger>
          {lines.map((line, index) => (
            <Link key={line.href} href={line.href} className="wholesale-path-card">
              <div className="wholesale-path-card__image">
                <img src={images[index]} alt={index === 0 ? "Polished Indonesian cabochons on volcanic rock" : "Agate slab from the collection"} loading="lazy" decoding="async" />
                <span>{line.index}</span>
              </div>
              <div className="wholesale-path-card__body">
                <p className="eyebrow">{line.eyebrow}</p>
                <h2>{line.title}</h2>
                <p>{line.body}</p>
                <div className="wholesale-path-card__facts">{line.facts.map((fact) => <span key={fact}>{fact}</span>)}</div>
                <strong>{line.action}<ArrowIcon /></strong>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
