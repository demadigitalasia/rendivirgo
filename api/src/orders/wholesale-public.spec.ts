import { strict as assert } from "node:assert";
import { test } from "node:test";
import { assertPriceFreeQuery, toPublicWholesaleItem } from "./wholesale-public";
import { WholesaleCatalogQueryDto } from "./dto/wholesale-catalog-query.dto";

const product = {
  id: "p1", slug: "stone", name: "Stone", sku: "RV-1", stoneType: "AGATE", origin: "Sumatra", tone: "moss",
  description: "A stone", condition: "Natural", unit: "piece", stockModel: "Quantity", stockQuantity: 7,
  category: { slug: "cabochons", name: "Cabochons" }, images: [{ url: "/a.webp" }],
  // Fields a real database row carries that must never reach the public response.
  price: 91.25, wholesalePrice: 44.5, wholesalePiecesPerUnit: 3, weightGram: 12,
  variants: [{ id: "v1", name: "Large", sku: "RV-1-L", stockQuantity: 7, price: 91.25, wholesalePrice: 44.5, wholesalePiecesPerUnit: 3, weightGram: 12 }],
};

test("public wholesale items carry no price, pack size, weight or exact stock", () => {
  const json = JSON.stringify(toPublicWholesaleItem(product));
  assert.doesNotMatch(json, /price|piecesPerUnit|weight|stockQuantity|availableQuantity|44\.5|91\.25/i);
  assert.equal(toPublicWholesaleItem(product).available, true);
  assert.equal(toPublicWholesaleItem(product).variants[0].available, true);
});

test("price sorting and price ranges are refused for the public catalog", () => {
  const query = (values: Partial<WholesaleCatalogQueryDto>) => Object.assign(new WholesaleCatalogQueryDto(), values);
  assert.doesNotThrow(() => assertPriceFreeQuery(query({})));
  for (const values of [{ sort: "price-asc" as const }, { sort: "price-desc" as const }, { minPrice: 1 }, { maxPrice: 50 }]) {
    assert.throws(() => assertPriceFreeQuery(query(values)), /approved Wholesale accounts only/);
  }
});
