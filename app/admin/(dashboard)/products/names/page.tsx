"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch, errorMessage, formatNumber, useApi } from "@/components/admin/api";
import { DataTable, type Column } from "@/components/admin/data-table";
import { toast } from "@/components/admin/toast";
import {
  Badge,
  Button,
  Card,
  ConfirmButton,
  Loading,
  PageHeader,
  Stat,
  TextInput,
} from "@/components/admin/ui";
import "./names.css";

type Proposal = {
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

type ProposalResponse = {
  items: Proposal[];
  summary: {
    total: number;
    uniqueNames: number;
    duplicateGroups: number;
    duplicateProducts: number;
    missingOrigin: number;
    missingDimensions: number;
    missingMohs: number;
  };
};

export default function AdminProductNamesPage() {
  const state = useApi<ProposalResponse>("/api/admin/product-names");
  const [search, setSearch] = useState("");
  const [onlyChanges, setOnlyChanges] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [applying, setApplying] = useState(false);

  const allItems = state.data?.items ?? [];
  const byId = useMemo(() => new Map(allItems.map((item) => [item.id, item])), [allItems]);
  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allItems.filter((item) => {
      if (onlyChanges && !item.change) return false;
      if (!query) return true;
      return item.name.toLowerCase().includes(query)
        || item.proposedName.toLowerCase().includes(query)
        || item.sku.toLowerCase().includes(query)
        || item.slug.toLowerCase().includes(query);
    });
  }, [allItems, onlyChanges, search]);

  useEffect(() => {
    if (!state.data) return;
    setSelected(state.data.items.filter((item) => item.change).map((item) => item.id));
  }, [state.data]);

  const selectedChanges = selected.filter((id) => byId.get(id)?.change);

  const toggle = (id: string) => {
    setSelected((current) => current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]);
  };

  const toggleAll = (checked: boolean) => {
    const ids = visible.filter((item) => item.change).map((item) => item.id);
    setSelected((current) => checked ? [...new Set([...current, ...ids])] : current.filter((id) => !ids.includes(id)));
  };

  const apply = async () => {
    if (!selectedChanges.length) return;
    setApplying(true);
    try {
      const result = await apiFetch<{ updated: number; skipped: number }>("/api/admin/product-names/apply", {
        method: "POST",
        json: {
          items: selectedChanges.map((id) => ({ id, expectedName: byId.get(id)?.name ?? "" })),
        },
      });
      toast.success(`Renamed ${result.updated} product${result.updated === 1 ? "" : "s"}${result.skipped ? `; ${result.skipped} skipped` : ""}`);
      state.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setApplying(false);
    }
  };

  const columns: Array<Column<Proposal>> = [
    { key: "sku", header: "SKU", render: (item) => <span className="names-sku">{item.sku}</span> },
    { key: "current", header: "Current name", render: (item) => <span className="names-current">{item.name}</span> },
    { key: "proposed", header: "Proposed name", render: (item) => item.change ? <span className="names-proposed">{item.proposedName}</span> : <span className="names-unchanged">No change</span> },
    { key: "dimensions", header: "Dimensions", render: (item) => item.dimensions ?? "—" },
    { key: "duplicates", header: "Used", render: (item) => <Badge tone={item.duplicateCount > 1 ? "amber" : "gray"}>{item.duplicateCount}×</Badge> },
  ];

  return (
    <>
      <PageHeader
        title="Product names"
        subtitle="Review the proposed names before applying them to the shop"
        actions={<Button size="sm" onClick={state.refresh}>Refresh</Button>}
      />

      <div className="rv-content">
        {state.loading && !state.data ? <Loading label="Building proposals…" /> : null}
        {state.error ? (
          <Card title="Could not build proposals">
            <p className="rv-error-text">{state.error}</p>
          </Card>
        ) : null}

        {state.data ? (
          <>
            <div className="names-summary">
              <Stat label="Products" value={formatNumber(state.data.summary.total)} hint="Published only" />
              <Stat label="Unique names" value={formatNumber(state.data.summary.uniqueNames)} hint={`${state.data.summary.duplicateGroups} duplicate groups`} />
              <Stat label="To rename" value={formatNumber(state.data.summary.duplicateProducts)} hint="Duplicate names" tone="attention" />
              <Stat label="Missing origin" value={formatNumber(state.data.summary.missingOrigin)} hint="Fill in the admin" />
              <Stat label="Missing Mohs" value={formatNumber(state.data.summary.missingMohs)} hint="Needs approval" />
            </div>

            <Card
              title="Proposals"
              description="Only names are changed. Slugs stay the same, so existing URLs need no redirects."
              actions={
                <ConfirmButton
                  variant="primary"
                  size="sm"
                  title="Apply selected names?"
                  description={`${selectedChanges.length} product${selectedChanges.length === 1 ? "" : "s"} will be renamed. Slugs and prices are not changed.`}
                  confirmLabel="Apply names"
                  onConfirm={apply}
                >
                  Apply selected{selectedChanges.length ? ` (${selectedChanges.length})` : ""}
                </ConfirmButton>
              }
            >
              {applying ? <p className="rv-hint" role="status">Applying names…</p> : null}
              <div className="names-toolbar">
                <TextInput value={search} onChange={setSearch} placeholder="Search current name, proposed name, SKU or slug" />
                <label className="names-toggle">
                  <input type="checkbox" checked={onlyChanges} onChange={(event) => setOnlyChanges(event.target.checked)} />
                  <span>Only rows that change</span>
                </label>
              </div>
              <p className="names-note">
                The proposal adds the shape, category and dimensions to duplicate names. Review the examples, then apply all
                selected rows. Names that already have a unique, descriptive name are left alone.
              </p>
              <div className="names-table">
                <DataTable
                  columns={columns}
                  items={visible}
                  rowKey={(item) => item.id}
                  ariaLabel="Product name proposals"
                  selectable
                  selectedIds={selected}
                  onToggleSelect={toggle}
                  onToggleSelectAll={toggleAll}
                  getRowLabel={(item) => item.sku}
                  emptyTitle="No proposals match"
                  emptyDescription="Try a different search or include rows that do not change."
                />
              </div>
            </Card>
          </>
        ) : null}
      </div>
    </>
  );
}
