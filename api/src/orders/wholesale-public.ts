import { BadRequestException } from "@nestjs/common";
import type { Prisma } from "../../generated/prisma";
import type { WholesaleCatalogQueryDto } from "./dto/wholesale-catalog-query.dto";

/** Demo rows and photo-less rows are never shown to people who are not approved. */
export const PUBLIC_WHOLESALE_WHERE: Prisma.ProductWhereInput = {
  images: { some: {} },
  NOT: { sku: { startsWith: "DEMO-WH-" } },
};

/** A price sort or price range would reveal prices indirectly, so both are refused. */
export function assertPriceFreeQuery(query: WholesaleCatalogQueryDto) {
  if (query.sort.startsWith("price-") || query.minPrice !== undefined || query.maxPrice !== undefined) {
    throw new BadRequestException("Price sorting and price filters are available to approved Wholesale accounts only");
  }
}

type PublicSource = {
  id: string; slug: string; name: string; sku: string; stoneType: string; origin: string; tone: string;
  description: string; condition: string; unit: string; stockModel: string; stockQuantity: number | null;
  category: { slug: string; name: string };
  images: Array<{ url: string }>;
  variants: Array<{ id: string; name: string; sku: string; stockQuantity: number }>;
};

/** Allow-list mapping: a field is public only if it is written here. Never spread the product. */
export function toPublicWholesaleItem(product: PublicSource) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    sku: product.sku,
    categorySlug: product.category.slug,
    categoryName: product.category.name,
    stoneType: product.stoneType,
    origin: product.origin,
    condition: product.condition,
    tone: product.tone,
    description: product.description,
    unit: product.unit,
    stockModel: product.stockModel,
    imageUrl: product.images[0]?.url ?? null,
    available: product.variants.length
      ? product.variants.some((variant) => variant.stockQuantity > 0)
      : product.stockModel === "Unique" || (product.stockQuantity ?? 0) > 0,
    variants: product.variants.map((variant) => ({
      id: variant.id,
      name: variant.name,
      sku: variant.sku,
      available: variant.stockQuantity > 0,
    })),
  };
}
