import { strict as assert } from "node:assert";
import { test } from "node:test";
import { buildProductNameProposals, formatDimensions, type ProductNameSource } from "./product-names";

const base: ProductNameSource = {
  id: "p1", sku: "RV-1", slug: "one", name: "Indo Agate", description: "A polished oval cabochon.",
  categorySlug: "cabochons", lengthMm: 32, widthMm: 24, heightMm: 6, origin: "SUMATRA", mohsHardness: null,
};

test("duplicate names get a shape, form and size while unique names are kept", () => {
  const result = buildProductNameProposals([
    { ...base, id: "p1", sku: "RV-1" },
    { ...base, id: "p2", sku: "RV-2", lengthMm: 40, widthMm: 30 },
    { ...base, id: "p3", sku: "RV-3", name: "Forest River Cabochon", description: "A one-off stone." },
  ]);
  assert.equal(result.summary.total, 3);
  assert.equal(result.summary.uniqueNames, 2);
  assert.equal(result.summary.duplicateGroups, 1);
  assert.equal(result.summary.duplicateProducts, 2);
  assert.equal(result.items.find((item) => item.id === "p3")?.change, false);
  assert.match(result.items.find((item) => item.id === "p1")?.proposedName ?? "", /Indo Agate Oval Cabochon · 32 × 24 × 6 mm/);
  assert.match(result.items.find((item) => item.id === "p2")?.proposedName ?? "", /40 × 30/);
});

test("identical proposals fall back to the SKU suffix", () => {
  const result = buildProductNameProposals([
    { ...base, id: "p1", sku: "RV-AAAA" },
    { ...base, id: "p2", sku: "RV-BBBB" },
  ]);
  const names = result.items.map((item) => item.proposedName);
  assert.notEqual(names[0], names[1]);
  assert.ok(names.some((name) => name.endsWith("AAAA") || name.endsWith("BBBB")));
});

test("summary reports missing data and dimensions format", () => {
  const result = buildProductNameProposals([
    { ...base, id: "p1" },
    { ...base, id: "p2", lengthMm: null, widthMm: null, origin: " - ", mohsHardness: 7 },
  ]);
  assert.equal(result.summary.missingOrigin, 1);
  assert.equal(result.summary.missingDimensions, 1);
  assert.equal(result.summary.missingMohs, 1);
  assert.equal(formatDimensions(base), "32 × 24 × 6 mm");
  assert.equal(formatDimensions({ lengthMm: null, widthMm: null, heightMm: null }), null);
});
