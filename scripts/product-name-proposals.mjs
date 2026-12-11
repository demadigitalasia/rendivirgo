#!/usr/bin/env node
/**
 * Read-only product data audit. It never writes to the store.
 *
 * It fetches the public product API and writes:
 *   docs/audits/<date>-product-name-proposals.csv
 *   docs/audits/<date>-product-data-gaps.csv
 *
 * Name proposals are conservative: unique names are kept, duplicate names get a
 * shape/category and dimensions suffix so adjacent cards can be told apart.
 */

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const base = (process.env.API_ORIGIN ?? "https://rendivirgo.com").replace(/\/$/, "");
const date = new Date().toISOString().slice(0, 10);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const auditDir = resolve(root, "docs", "audits");

const shapes = [
  "oval", "round", "teardrop", "pear", "freeform", "butterfly", "marquise", "triangle",
  "cushion", "heart", "hexagon", "square", "rectangle", "baguette", "shield", "cross", "star", "moon",
];

const categoryForm = {
  cabochons: "Cabochon",
  pair: "Pair",
  slab: "Slab",
  rough: "Rough",
  specimen: "Specimen",
};

function csvCell(value) {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function csv(rows, columns) {
  return [columns.join(","), ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(","))].join("\n") + "\n";
}

function dimensions(product) {
  const size = product.dimensionsMm ?? {};
  if (!size.length || !size.width) return "";
  return `${size.length} × ${size.width}${size.height ? ` × ${size.height}` : ""} mm`;
}

function inferShape(product) {
  const haystack = `${product.name} ${product.description ?? ""}`.toLowerCase();
  const found = shapes.find((shape) => new RegExp(`\\b${shape}\\b`, "i").test(haystack));
  return found ?? null;
}

function proposedName(product, duplicateCount, usedNames) {
  const current = String(product.name ?? "").trim();
  const shape = inferShape(product);
  const form = categoryForm[product.categorySlug] ?? null;
  const size = dimensions(product);
  const parts = [current];
  if (shape && !current.toLowerCase().includes(shape)) parts.push(shape[0].toUpperCase() + shape.slice(1));
  if (form && !current.toLowerCase().includes(form.toLowerCase())) parts.push(form);
  if (size) parts.push(`· ${size}`);
  let name = parts.join(" ");
  if (name.length > 120) name = `${name.slice(0, 117)}…`;
  if (usedNames.has(name.toLowerCase())) name = `${name} · ${String(product.sku).slice(-4)}`;
  usedNames.add(name.toLowerCase());
  return { name, duplicateCount };
}

async function fetchAllProducts() {
  const products = [];
  let page = 1;
  let pageCount = 1;
  do {
    const response = await fetch(`${base}/api/products?pageSize=100&page=${page}`, { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error(`Product API returned ${response.status} for page ${page}`);
    const payload = await response.json();
    products.push(...(payload.items ?? []));
    pageCount = payload.pageCount ?? 1;
    page += 1;
  } while (page <= pageCount);
  return products;
}

const products = await fetchAllProducts();
if (!products.length) throw new Error("No products returned; refusing to write an empty report");

const nameCounts = new Map();
for (const product of products) {
  const name = String(product.name ?? "").trim().toLowerCase();
  nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
}

const usedNames = new Set();
const nameRows = [];
const gapRows = [];
for (const product of products) {
  const current = String(product.name ?? "").trim();
  const duplicateCount = nameCounts.get(current.toLowerCase()) ?? 0;
  const isDuplicate = duplicateCount > 1;
  const proposal = isDuplicate ? proposedName(product, duplicateCount, usedNames) : { name: current };
  const size = dimensions(product);
  const missingOrigin = !product.origin || /^(-|not provided|not specified|unknown|n\/?a|none)$/i.test(String(product.origin).trim());
  nameRows.push({
    sku: product.sku,
    slug: product.slug,
    category: product.categorySlug,
    stone_type: product.stoneType,
    current_name: current,
    duplicate_count: duplicateCount,
    dimensions_mm: size,
    proposed_name: proposal.name,
    action: isDuplicate ? "rename" : "keep",
    slug_change: "keep existing slug",
  });
  gapRows.push({
    sku: product.sku,
    slug: product.slug,
    name: current,
    category: product.categorySlug,
    origin: product.origin || "",
    dimensions_mm: size,
    mohs: product.mohsHardness ?? "",
    missing_origin: missingOrigin ? "yes" : "no",
    missing_dimensions: size ? "no" : "yes",
    missing_mohs: product.mohsHardness ? "no" : "yes",
  });
}

const duplicateGroups = [...nameCounts.entries()].filter(([, count]) => count > 1);
const renameCount = nameRows.filter((row) => row.action === "rename").length;
await mkdir(auditDir, { recursive: true });
await writeFile(resolve(auditDir, `${date}-product-name-proposals.csv`), csv(nameRows, [
  "sku", "slug", "category", "stone_type", "current_name", "duplicate_count", "dimensions_mm", "proposed_name", "action", "slug_change",
]));
await writeFile(resolve(auditDir, `${date}-product-data-gaps.csv`), csv(gapRows, [
  "sku", "slug", "name", "category", "origin", "dimensions_mm", "mohs", "missing_origin", "missing_dimensions", "missing_mohs",
]));

console.log(JSON.stringify({
  source: base,
  products: products.length,
  uniqueNames: nameCounts.size,
  duplicateGroups: duplicateGroups.length,
  duplicateProducts: renameCount,
  missingOrigin: gapRows.filter((row) => row.missing_origin === "yes").length,
  missingDimensions: gapRows.filter((row) => row.missing_dimensions === "yes").length,
  missingMohs: gapRows.filter((row) => row.missing_mohs === "yes").length,
  reports: [
    `docs/audits/${date}-product-name-proposals.csv`,
    `docs/audits/${date}-product-data-gaps.csv`,
  ],
}, null, 2));
