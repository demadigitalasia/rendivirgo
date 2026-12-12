"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiUrl, formatNumber, formatUSD, useApi, useList, type ListParams } from "@/components/admin/api";
import { DataTable, TablePagination, type Column } from "@/components/admin/data-table";
import type { ApiProduct } from "@/components/admin/product-form";
import { Badge, Button, Card, PageHeader, Select, Tabs, TextInput } from "@/components/admin/ui";
import "./catalog.css";

type CatalogKind = "retail" | "wholesale" | "rough";
type ProductKind = Exclude<CatalogKind, "rough">;

type ApiCategory = { id: string; slug: string; name: string; productCount: number };

type ApiRoughMaterial = {
  id: string;
  sku: string;
  name: string;
  stoneType: string;
  origin: string;
  images: string[];
  pricePerKg: number;
  availableKg: number | null;
  isAvailable: boolean;
  isPublished: boolean;
};

const PDF_PATH = "/api/admin/products/catalog.pdf";

const kindTabs: Array<{ value: CatalogKind; label: string }> = [
  { value: "retail", label: "Retail" },
  { value: "wholesale", label: "Wholesale – finished" },
  { value: "rough", label: "Wholesale – rough materials" },
];

const sortOptions = [
  { value: "name", label: "Name A–Z" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "weight-desc", label: "Weight: heaviest" },
];

export default function AdminCatalogPdfPage() {
  const [kind, setKind] = useState<CatalogKind>("retail");

  // The list filters live in the URL; open the matching catalog when the page is reloaded.
  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    if (search.get("catalog") === "rough") setKind("rough");
    else if (search.get("channel") === "wholesale") setKind("wholesale");
  }, []);

  const changeKind = (value: string) => {
    const next = value as CatalogKind;
    // Drop the previous catalog's filters so they do not leak into the next list.
    window.history.replaceState(null, "", `${window.location.pathname}${next === "rough" ? "?catalog=rough" : ""}`);
    setKind(next);
  };

  return (
    <>
      <PageHeader title="PDF Catalog" subtitle="Create a client-ready catalog from live published stock" />

      <div className="rv-content rv-catalog-pdf-content">
        <Tabs tabs={kindTabs} value={kind} onChange={changeKind} ariaLabel="Catalog type" />
        {kind === "rough" ? <RoughCatalogBuilder /> : <ProductCatalogBuilder key={kind} kind={kind} />}
      </div>
    </>
  );
}

// ------------------------------------------------------------------ shared

function CatalogActions({
  selectedCount,
  totalLabel,
  includePrice,
  onIncludePrice,
  priceLabel,
  priceHint,
  selectedPdfUrl,
  allPdfUrl,
  notice,
}: {
  selectedCount: number;
  totalLabel: string;
  includePrice: boolean;
  onIncludePrice: (value: boolean) => void;
  priceLabel: string;
  priceHint: string;
  selectedPdfUrl: string;
  allPdfUrl: string;
  notice?: string;
}) {
  return (
    <Card className="rv-card--catalog-builder" title="Build your catalog" description="Choose what to include in a shareable PDF.">
      <div className="rv-catalog-pdf__intro">
        <div className="rv-catalog-pdf__selection-summary">
          <span className="rv-catalog-pdf__eyebrow">CATALOG BUILDER</span>
          <strong>{selectedCount ? `${selectedCount} item${selectedCount === 1 ? "" : "s"} selected` : "Choose items for your PDF"}</strong>
          <p className="rv-hint">Select items below, or include everything that matches your filters.</p>
        </div>
        <label className="rv-catalog-pdf__price-option">
          <input type="checkbox" checked={includePrice} onChange={(event) => onIncludePrice(event.target.checked)} />
          <span>
            <strong>{priceLabel}</strong>
            <small>{priceHint}</small>
          </span>
        </label>
      </div>
      {notice ? <p className="rv-catalog-pdf__notice">{notice}</p> : null}
      <div className="rv-catalog-pdf__actions">
        <a className={selectedCount ? "rv-btn rv-btn--primary" : "rv-btn rv-btn--disabled"} href={selectedCount ? selectedPdfUrl : undefined} aria-disabled={!selectedCount}>
          Download selected PDF{selectedCount ? ` · ${selectedCount}` : ""}
        </a>
        <a className="rv-btn" href={allPdfUrl}>
          Download all filtered
          <span className="rv-catalog-pdf__action-count">{totalLabel}</span>
        </a>
      </div>
    </Card>
  );
}

function ProductCell({ name, href, sku, image }: { name: string; href: string; sku: string | null; image?: string }) {
  return (
    <div className="rv-catalog-pdf__product">
      {image ? (
        <img className="rv-catalog-pdf__product-image" src={image} alt="" />
      ) : (
        <span className="rv-catalog-pdf__product-placeholder" aria-hidden="true">{name.slice(0, 1)}</span>
      )}
      <div className="rv-catalog-pdf__product-copy">
        <Link href={href}>{name}</Link>
        <span className="rv-hint rv-mono">{sku ?? "SKU not set"}</span>
      </div>
    </div>
  );
}

function useSelection() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const toggle = (id: string) => setSelectedIds((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
  const toggleAll = (ids: string[], checked: boolean) =>
    setSelectedIds((current) => (checked ? Array.from(new Set([...current, ...ids])) : current.filter((id) => !ids.includes(id))));
  return { selectedIds, setSelectedIds, toggle, toggleAll };
}

function wholesalePriceLabel(product: ApiProduct) {
  const unit = product.unit || "piece";
  const prices = product.variants.length
    ? product.variants.map((variant) => variant.wholesalePrice ?? product.wholesalePrice)
    : [product.wholesalePrice];
  const valid = prices.filter((value): value is number => typeof value === "number" && value > 0);
  if (!valid.length) return "Not set";
  const lowest = Math.min(...valid);
  return `${valid.some((value) => value !== lowest) ? "From " : ""}${formatUSD(lowest)} / ${unit}`;
}

// ------------------------------------------------------------------ retail & wholesale finished

function ProductCatalogBuilder({ kind }: { kind: ProductKind }) {
  const wholesale = kind === "wholesale";
  const initialParams = useMemo<ListParams>(
    () => ({ page: 1, pageSize: 100, status: "Published", inStock: "true", sort: "name", ...(wholesale ? { channel: "wholesale" } : {}) }),
    [wholesale],
  );
  const list = useList<ApiProduct>("/api/admin/products", initialParams);
  const categoriesState = useApi<ApiCategory[]>("/api/admin/categories");
  const selection = useSelection();
  const [includePrice, setIncludePrice] = useState(true);

  const items = list.data?.items ?? [];
  const params = list.params;

  const setFilter = (patch: ListParams) => {
    selection.setSelectedIds([]);
    list.update({ ...patch, page: 1 });
  };

  const allPdfUrl = apiUrl(PDF_PATH, { kind, search: params.search, category: params.category, sort: params.sort, includePrice, all: true });
  const selectedPdfUrl = apiUrl(PDF_PATH, { kind, ids: selection.selectedIds.join(","), sort: params.sort, includePrice });

  const columns: Array<Column<ApiProduct>> = [
    {
      key: "name",
      header: "Product",
      render: (product) => <ProductCell name={product.name} href={`/admin/products/${product.id}`} sku={product.sku} image={product.imageUrls[0]} />,
    },
    { key: "category", header: "Category", render: (product) => product.category.name },
    wholesale
      ? { key: "wholesalePrice", header: "Wholesale price", align: "right", render: (product) => wholesalePriceLabel(product) }
      : { key: "price", header: "Price", align: "right", render: (product) => formatUSD(product.price) },
    {
      key: "stock",
      header: "Stock",
      align: "right",
      render: (product) => (product.stockModel === "Unique" ? "1 unique" : formatNumber(product.stockQuantity)),
    },
  ];

  return (
    <>
      <CatalogActions
        selectedCount={selection.selectedIds.length}
        totalLabel={list.data ? String(list.data.total) : "…"}
        includePrice={includePrice}
        onIncludePrice={setIncludePrice}
        priceLabel={wholesale ? "Include wholesale prices" : "Include prices"}
        priceHint={wholesale ? "Trade price per selling unit, plus the order minimum" : "Show product prices in the PDF"}
        selectedPdfUrl={selectedPdfUrl}
        allPdfUrl={allPdfUrl}
        notice={wholesale && includePrice ? "This PDF shows trade prices. Share it only with approved wholesale buyers." : undefined}
      />

      <Card className="rv-card--pdf-products" flush>
        <div className="rv-catalog-pdf__toolbar">
          <label className="rv-catalog-pdf__search">
            <span>Search catalog</span>
            <TextInput id="rv-catalog-search" type="search" value={list.searchInput} onChange={list.setSearchInput} placeholder="Product name, SKU, or origin" />
          </label>
          <div className="rv-catalog-pdf__filter">
            <label htmlFor="rv-catalog-category">Category</label>
            <Select
              id="rv-catalog-category"
              value={String(params.category ?? "")}
              onChange={(value) => setFilter({ category: value || undefined })}
              options={(categoriesState.data ?? []).map((category) => ({ value: category.slug, label: category.name }))}
              placeholder="All categories"
              ariaLabel="Filter catalog by category"
            />
          </div>
          <div className="rv-catalog-pdf__filter">
            <label htmlFor="rv-catalog-sort">Sort by</label>
            <Select id="rv-catalog-sort" value={String(params.sort ?? "name")} onChange={(value) => setFilter({ sort: value })} options={sortOptions} ariaLabel="Sort catalog" />
          </div>
          <Button className="rv-catalog-pdf__reset" size="sm" onClick={() => { selection.setSelectedIds([]); list.reset(); }}>Reset filters</Button>
        </div>

        <div className="rv-catalog-pdf__status">
          <div className="rv-inline">
            <Badge tone="green">{wholesale ? "Published, sold wholesale & in stock" : "Published, sold on web & in stock"}</Badge>
            <span className="rv-catalog-pdf__result-count">{list.data ? `${list.data.total} products` : "Loading products…"}</span>
          </div>
          {selection.selectedIds.length ? (
            <div className="rv-catalog-pdf__selection-tools">
              <span>{selection.selectedIds.length} selected</span>
              <Button size="sm" variant="ghost" onClick={() => selection.setSelectedIds([])}>Clear selection</Button>
            </div>
          ) : <span className="rv-hint">Select rows to create a custom PDF.</span>}
        </div>

        <DataTable
          columns={columns}
          items={items}
          loading={list.loading && !list.data}
          rowKey={(product) => product.id}
          getRowLabel={(product) => product.name}
          ariaLabel="Available products for PDF catalog"
          selectable
          selectedIds={selection.selectedIds}
          onToggleSelect={selection.toggle}
          onToggleSelectAll={(checked) => selection.toggleAll(items.map((item) => item.id), checked)}
          emptyTitle={wholesale ? "No wholesale products available" : "No available products"}
          emptyDescription={
            wholesale
              ? "Turn on “Sell in wholesale” for published products with stock, or adjust the filters."
              : "Adjust the search or category filter, or publish products with available stock first."
          }
        />

        {list.data && list.data.total > 0 ? (
          <TablePagination page={list.data.page} pageCount={list.data.pageCount} total={list.data.total} pageSize={list.data.pageSize} onPage={list.setPage} />
        ) : null}
      </Card>

      {list.error ? <p className="rv-error-text">{list.error}</p> : null}
    </>
  );
}

// ------------------------------------------------------------------ rough materials

function RoughCatalogBuilder() {
  const state = useApi<ApiRoughMaterial[]>("/api/admin/rough-materials");
  const selection = useSelection();
  const [includePrice, setIncludePrice] = useState(true);
  const [search, setSearch] = useState("");

  const available = useMemo(() => (state.data ?? []).filter((material) => material.isPublished && material.isAvailable), [state.data]);
  const items = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return available;
    return available.filter((material) => [material.name, material.sku, material.stoneType, material.origin].some((value) => value.toLowerCase().includes(term)));
  }, [available, search]);

  // The PDF has no search filter for materials, so "all filtered" sends the visible rows by id.
  const filtered = items.length !== available.length;
  const allPdfUrl = filtered
    ? apiUrl(PDF_PATH, { kind: "rough", ids: items.map((material) => material.id).join(","), includePrice })
    : apiUrl(PDF_PATH, { kind: "rough", all: true, includePrice });
  const selectedPdfUrl = apiUrl(PDF_PATH, { kind: "rough", ids: selection.selectedIds.join(","), includePrice });

  const columns: Array<Column<ApiRoughMaterial>> = [
    {
      key: "name",
      header: "Material",
      render: (material) => <ProductCell name={material.name} href="/admin/rough-materials" sku={material.sku} image={material.images[0]} />,
    },
    { key: "stoneType", header: "Stone type", render: (material) => material.stoneType },
    { key: "origin", header: "Origin", render: (material) => material.origin },
    { key: "pricePerKg", header: "Price / kg", align: "right", render: (material) => formatUSD(material.pricePerKg) },
    {
      key: "availableKg",
      header: "Available",
      align: "right",
      render: (material) => (material.availableKg === null ? "On request" : `${formatNumber(material.availableKg)} kg`),
    },
  ];

  return (
    <>
      <CatalogActions
        selectedCount={selection.selectedIds.length}
        totalLabel={state.data ? String(items.length) : "…"}
        includePrice={includePrice}
        onIncludePrice={setIncludePrice}
        priceLabel="Include prices per kg"
        priceHint="Price per kilogram, plus the minimum order"
        selectedPdfUrl={selectedPdfUrl}
        allPdfUrl={allPdfUrl}
        notice={includePrice ? "This PDF shows trade prices. Share it only with wholesale buyers." : undefined}
      />

      <Card className="rv-card--pdf-products" flush>
        <div className="rv-catalog-pdf__toolbar">
          <label className="rv-catalog-pdf__search">
            <span>Search materials</span>
            <TextInput id="rv-catalog-rough-search" type="search" value={search} onChange={setSearch} placeholder="Material name, SKU, stone type, or origin" />
          </label>
          <Button className="rv-catalog-pdf__reset" size="sm" onClick={() => { selection.setSelectedIds([]); setSearch(""); }}>Reset filters</Button>
        </div>

        <div className="rv-catalog-pdf__status">
          <div className="rv-inline">
            <Badge tone="green">Published & available</Badge>
            <span className="rv-catalog-pdf__result-count">{state.data ? `${items.length} materials` : "Loading materials…"}</span>
          </div>
          {selection.selectedIds.length ? (
            <div className="rv-catalog-pdf__selection-tools">
              <span>{selection.selectedIds.length} selected</span>
              <Button size="sm" variant="ghost" onClick={() => selection.setSelectedIds([])}>Clear selection</Button>
            </div>
          ) : <span className="rv-hint">Select rows to create a custom PDF.</span>}
        </div>

        <DataTable
          columns={columns}
          items={items}
          loading={state.loading && !state.data}
          rowKey={(material) => material.id}
          getRowLabel={(material) => material.name}
          ariaLabel="Available rough materials for PDF catalog"
          selectable
          selectedIds={selection.selectedIds}
          onToggleSelect={selection.toggle}
          onToggleSelectAll={(checked) => selection.toggleAll(items.map((item) => item.id), checked)}
          emptyTitle="No rough materials available"
          emptyDescription="Publish rough materials and mark them available in Rough materials first."
        />
      </Card>

      {state.error ? <p className="rv-error-text">{state.error}</p> : null}
    </>
  );
}
