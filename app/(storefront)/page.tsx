import type { Metadata } from "next";
import { HomeContent } from "@/components/home-content";
import { absoluteUrl, siteUrl, socialMetadata } from "@/lib/seo";
import { getHeroSlides, getBlogPosts, getCategories, getProducts, getPublicSettings, getSiteContent, getTestimonials } from "@/lib/storefront";
import { dictionaries } from "@/lib/i18n";
import { getRequestLanguage } from "@/lib/server-locale";
import { localizedAlternates, localizedPath } from "@/lib/locale";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const language = await getRequestLanguage();
  const [content, translatedContent, heroDocument] = await Promise.all([
    getSiteContent(language),
    language === "en" ? getSiteContent("id") : Promise.resolve(null),
    getHeroSlides(),
  ]);
  const hasIndonesianTranslation = language === "id" ? content.contentLocale === "id" : translatedContent?.contentLocale === "id";
  const translated = language !== "id" || content.contentLocale === "id";
  const title = (translated && content.metaTitle?.trim()) || `RENDI VIRGO | ${dictionaries[language].metadata.homeTitle}`;
  const description = (translated && content.metaDescription?.trim()) || dictionaries[language].metadata.homeDescription;
  return {
    title,
    description,
    ...socialMetadata(title, description, hasIndonesianTranslation ? localizedPath("/", language) : "/"),
    alternates: localizedAlternates("/", language, hasIndonesianTranslation),
  };
}

export default async function HomePage() {
  const language = await getRequestLanguage();
  const [featuredResult, categories, siteContent, testimonials, store, heroDocument, journalResult, materialsSlab] = await Promise.all([
    getProducts({ featured: true, pageSize: 8 }, language),
    getCategories(language),
    getSiteContent(language),
    getTestimonials(language),
    getPublicSettings(),
    getHeroSlides(),
    getBlogPosts({ pageSize: 3 }, language),
    getProducts({ category: "slab", pageSize: 1, sort: "featured" }, language),
  ]);

  let featuredPool = featuredResult.products;
  if (!featuredPool.length) {
    const latest = await getProducts({ pageSize: 8, sort: "newest" }, language);
    featuredPool = latest.products;
  }
  const featured = featuredPool.slice(0, 4);
  // Decorative slots show real catalog photos; prefer one that is not already in the grid below.
  const spotlight = [...featuredPool.slice(4), ...featured].find((product) => product.images.length);

  // Only categories that actually have something to buy, illustrated by one of their own products.
  const categoryTiles = await Promise.all(categories
    .filter((category) => category.productCount !== 0)
    .slice(0, 5)
    .map(async (category) => ({
      slug: category.slug,
      name: category.name,
      contentLocale: category.contentLocale,
      imageUrl: category.imageUrl
        || (await getProducts({ category: category.slug, pageSize: 1 }, language)).products[0]?.images[0]
        || null,
    })));

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: store.store.name || "RENDI VIRGO",
    url: siteUrl(),
    logo: absoluteUrl("/brand/rendi-virgo-flat-green.webp"),
    email: store.store.email || undefined,
    address: store.store.address
      ? { "@type": "PostalAddress", streetAddress: store.store.address }
      : undefined,
    sameAs: Object.values(store.store.socials ?? {}).filter(Boolean),
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: store.store.name || "RENDI VIRGO",
    url: siteUrl(),
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl()}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, "\\u003c") }} />
      <HomeContent
        heroDocument={heroDocument}
        featured={featured}
        categories={categoryTiles}
        spotlight={spotlight ? { slug: spotlight.slug, categorySlug: spotlight.categorySlug, name: spotlight.name, origin: spotlight.origin, imageUrl: spotlight.images[0] } : null}
        siteContent={siteContent}
        testimonials={testimonials}
        articles={journalResult.posts}
        materialsImages={{
          dial: "/images/rendi-virgo-hero-stones.webp",
          architectural: materialsSlab.products[0]?.images[0] ?? "/images/wholesale/rough-materials-banner.png",
        }}
        whatsapp={store.store.whatsapp}
        whatsappSecondary={store.store.whatsappSecondary}
      />
    </>
  );
}
