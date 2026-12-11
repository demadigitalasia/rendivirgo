const SHAPES = [
  "oval", "round", "teardrop", "pear", "freeform", "butterfly", "marquise", "triangle",
  "cushion", "heart", "hexagon", "square", "rectangle", "baguette", "shield", "cross", "star", "moon",
];

const CATEGORY_FORM: Record<string, string> = {
  cabochons: "Cabochon",
  pair: "Pair",
  slab: "Slab",
  rough: "Rough",
  specimen: "Specimen",
};

export type ProductNameSource = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string;
  categorySlug: string;
  lengthMm: number | null;
  widthMm: number | null;
  heightMm: number | null;
  origin: string;
  mohsHardness: number | null;
};

export type ProductNameProposal = {
  id: string;
  sku: string;
  slug: string;
  categorySlug: string;
  name: string;
  proposedName: string;
  duplicateCount: number;
  change: boolean;
  dimensions: string | null;
};

export type ProductNameSummary = {
  total: number;
  uniqueNames: number;
  duplicateGroups: number;
  duplicateProducts: number;
  missingOrigin: number;
  missingDimensions: number;
  missingMohs: number;
};

export function formatDimensions(product: Pick<ProductNameSource, "lengthMm" | "widthMm" | "heightMm">): string | null {
  if (!product.lengthMm || !product.widthMm) return null;
  return `${product.lengthMm} × ${product.widthMm}${product.heightMm ? ` × ${product.heightMm}` : ""} mm`;
}

function inferShape(product: ProductNameSource): string | null {
  const haystack = `${product.name} ${product.description}`.toLowerCase();
  return SHAPES.find((shape) => new RegExp(`\\b${shape}\\b`, "i").test(haystack)) ?? null;
}

function buildName(product: ProductNameSource, used: Set<string>): string {
  const current = product.name.trim();
  const shape = inferShape(product);
  const form = CATEGORY_FORM[product.categorySlug] ?? null;
  const dimensions = formatDimensions(product);
  const parts = [current];
  if (shape && !current.toLowerCase().includes(shape)) parts.push(shape[0].toUpperCase() + shape.slice(1));
  if (form && !current.toLowerCase().includes(form.toLowerCase())) parts.push(form);
  if (dimensions) parts.push(`· ${dimensions}`);
  let name = parts.join(" ").slice(0, 160);
  if (used.has(name.toLowerCase())) name = `${name} · ${product.sku.slice(-4)}`;
  return name;
}

export function buildProductNameProposals(products: ProductNameSource[]): {
  items: ProductNameProposal[];
  summary: ProductNameSummary;
} {
  const counts = new Map<string, number>();
  for (const product of products) {
    const key = product.name.trim().toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const used = new Set(products.filter((product) => (counts.get(product.name.trim().toLowerCase()) ?? 1) === 1).map((product) => product.name.trim().toLowerCase()));
  const items = products
    .map((product) => {
      const duplicateCount = counts.get(product.name.trim().toLowerCase()) ?? 1;
      const dimensions = formatDimensions(product);
      const proposedName = duplicateCount > 1 ? buildName(product, used) : product.name.trim();
      if (duplicateCount > 1) used.add(proposedName.toLowerCase());
      return {
        id: product.id,
        sku: product.sku,
        slug: product.slug,
        categorySlug: product.categorySlug,
        name: product.name,
        proposedName,
        duplicateCount,
        change: proposedName !== product.name,
        dimensions,
      };
    })
    .sort((left, right) => Number(right.change) - Number(left.change) || left.name.localeCompare(right.name) || left.sku.localeCompare(right.sku));

  const duplicateGroups = [...counts.values()].filter((count) => count > 1).length;
  return {
    items,
    summary: {
      total: products.length,
      uniqueNames: counts.size,
      duplicateGroups,
      duplicateProducts: items.filter((item) => item.duplicateCount > 1).length,
      missingOrigin: products.filter((product) => !product.origin || /^(-|not provided|not specified|unknown|n\/?a|none)$/i.test(product.origin.trim())).length,
      missingDimensions: products.filter((product) => !formatDimensions(product)).length,
      missingMohs: products.filter((product) => product.mohsHardness === null || product.mohsHardness === undefined).length,
    },
  };
}
