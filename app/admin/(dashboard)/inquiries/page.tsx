"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  apiFetch,
  errorMessage,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  useApi,
  useList,
  type PaginatedResponse,
} from "@/components/admin/api";
import { DataTable, TablePagination, type Column } from "@/components/admin/data-table";
import { toast } from "@/components/admin/toast";
import { countryNameForCode } from "@/lib/countries";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  KeyValue,
  Loading,
  PageHeader,
  Select,
  TextArea,
  TextInput,
} from "@/components/admin/ui";
import "./inquiries.css";

type InquiryLine = "DialPrecision" | "Architectural" | "Wholesale" | "Other";
type InquiryStatus = "New" | "Qualified" | "SampleSent" | "Quoted" | "Won" | "Lost";

type InquiryRow = {
  id: string;
  reference: string;
  line: InquiryLine;
  name: string;
  email: string;
  company: string | null;
  country: string;
  requestType: "SampleKit" | "Quotation" | "Question";
  formatSize: string | null;
  status: InquiryStatus;
  createdAt: string;
  mediaCount: number;
};

type InquiryMedia = { id: string; originalName: string; mimeType: string; size: number; createdAt: string };

type Inquiry = Omit<InquiryRow, "mediaCount"> & {
  website: string | null;
  quantity: string | null;
  materialPreference: string[];
  targetDate: string | null;
  currency: string | null;
  message: string;
  shippingAddress: string | null;
  sourcePath: string | null;
  adminNotes: string | null;
  quoteAmount: string | number | null;
  quoteCurrency: string | null;
  updatedAt: string;
  media: InquiryMedia[];
};

type InquiryListResponse = PaginatedResponse<InquiryRow> & {
  newCount: number;
  emailReadiness: { enabled: boolean; senderConfigured: boolean };
};

const lineLabels: Record<InquiryLine, string> = {
  DialPrecision: "Dial & Precision",
  Architectural: "Architectural & Interior",
  Wholesale: "Wholesale",
  Other: "Other",
};

const requestLabels: Record<Inquiry["requestType"], string> = {
  SampleKit: "Sample kit",
  Quotation: "Quotation",
  Question: "Question",
};

const quantityLabels: Record<string, string> = { Range1to10: "1–10", Range10to50: "10–50", Range50to250: "50–250", Range250plus: "250+" };
const targetDateLabels: Record<string, string> = { ASAP: "As soon as possible", OneToThreeMonths: "1–3 months", ThreeToSixMonths: "3–6 months", Unknown: "Needs advice" };

const statusTones: Record<InquiryStatus, "amber" | "blue" | "bronze" | "green" | "red"> = {
  New: "amber",
  Qualified: "blue",
  SampleSent: "bronze",
  Quoted: "blue",
  Won: "green",
  Lost: "red",
};

const statusOptions = (Object.keys(statusTones) as InquiryStatus[]).map((value) => ({ value, label: value.replace(/([a-z])([A-Z])/g, "$1 $2") }));
const lineOptions = (Object.keys(lineLabels) as InquiryLine[]).map((value) => ({ value, label: lineLabels[value] }));

export default function AdminInquiriesPage() {
  const state = useList<InquiryRow>("/api/admin/material-inquiries", { pageSize: 20 });
  const data = state.data as InquiryListResponse | null;
  const params = state.params;
  const hasFilters = Boolean(params.search || params.status || params.line);
  const searchParams = useSearchParams();
  const openId = searchParams.get("open");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detail = useApi<Inquiry>(selectedId ? `/api/admin/material-inquiries/${selectedId}` : null);
  const selected = detail.data && detail.data.id === selectedId ? detail.data : null;

  const [status, setStatus] = useState<InquiryStatus>("New");
  const [notes, setNotes] = useState("");
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteCurrency, setQuoteCurrency] = useState("USD");
  const [saving, setSaving] = useState(false);
  const [reply, setReply] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const listRefresh = state.refresh;

  useEffect(() => {
    if (openId && !selectedId) setSelectedId(openId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  useEffect(() => {
    if (!selected) return;
    setStatus(selected.status);
    setNotes(selected.adminNotes ?? "");
    setQuoteAmount(selected.quoteAmount === null || selected.quoteAmount === undefined ? "" : String(selected.quoteAmount));
    setQuoteCurrency(selected.quoteCurrency ?? "USD");
    setReply("");
    listRefresh();
  }, [selected?.id, listRefresh]);

  const columns: Array<Column<InquiryRow>> = [
    { key: "reference", header: "Reference", render: (item) => <button type="button" className="inquiries-link" onClick={() => setSelectedId(item.id)}>{item.reference}</button> },
    { key: "contact", header: "Contact", render: (item) => <div className="inquiries-contact"><strong>{item.name}</strong><span>{item.company || item.email}</span></div> },
    { key: "line", header: "Line", render: (item) => <div className="inquiries-line"><strong>{lineLabels[item.line]}</strong><span>{requestLabels[item.requestType]}</span></div> },
    { key: "status", header: "Status", render: (item) => <Badge tone={statusTones[item.status]}>{item.status.replace(/([a-z])([A-Z])/g, "$1 $2")}</Badge> },
    { key: "created", header: "Received", render: (item) => formatDate(item.createdAt) },
  ];

  const save = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      const amount = quoteAmount.trim();
      await apiFetch(`/api/admin/material-inquiries/${selectedId}`, {
        method: "PATCH",
        json: {
          status,
          adminNotes: notes.trim() || null,
          quoteAmount: amount ? Number(amount) : null,
          quoteCurrency: amount ? quoteCurrency : null,
        },
      });
      toast.success("Inquiry updated");
      detail.refresh();
      listRefresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const sendReply = async () => {
    if (!selectedId || reply.trim().length < 2) return;
    setSendingReply(true);
    try {
      const result = await apiFetch<{ ok: boolean; emailSent: boolean }>(`/api/admin/material-inquiries/${selectedId}/reply`, {
        method: "POST",
        json: { message: reply.trim() },
      });
      if (result.emailSent) toast.success("Reply sent to the customer");
      else toast.error("Reply saved in the log, but email delivery is not configured");
      setReply("");
      detail.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSendingReply(false);
    }
  };

  const attachments = selected?.media ?? [];

  return (
    <>
      <PageHeader
        title="Material inquiries"
        subtitle="Requests from the Dial & Precision and Architectural & Interior pages"
        actions={<Button size="sm" onClick={state.refresh}>Refresh</Button>}
      />

      <div className="rv-content">
        {data?.emailReadiness && (!data.emailReadiness.enabled || !data.emailReadiness.senderConfigured) ? (
          <Card title="Email delivery is not ready">
            <p className="rv-error-text">
              Inquiries are still saved here, but the buyer and admin emails will wait until RESEND_API_KEY and EMAIL_FROM are configured.
            </p>
          </Card>
        ) : null}

        {state.error ? (
          <Card title="Could not load inquiries">
            <p className="rv-error-text">{state.error}</p>
          </Card>
        ) : null}

        <div className="inquiries-layout">
          <Card title="Inbox" description={data ? `${formatNumber(data.newCount)} new · ${formatNumber(data.total)} total` : undefined} flush>
            <div className="rv-toolbar">
              <TextInput value={state.searchInput} onChange={state.setSearchInput} placeholder="Search reference, name, email or company" />
              <Select
                value={String(params.status ?? "")}
                onChange={(value) => state.update({ status: value || undefined, page: 1 })}
                options={statusOptions}
                placeholder="All statuses"
                ariaLabel="Filter inquiries by status"
              />
              <Select
                value={String(params.line ?? "")}
                onChange={(value) => state.update({ line: value || undefined, page: 1 })}
                options={lineOptions}
                placeholder="All lines"
                ariaLabel="Filter inquiries by line"
              />
              {hasFilters ? <Button size="sm" onClick={state.reset}>Reset</Button> : null}
            </div>

            <DataTable
              columns={columns}
              items={data?.items ?? []}
              loading={state.loading && !data}
              rowKey={(item) => item.id}
              ariaLabel="Material inquiries"
              emptyTitle="No inquiries yet"
              emptyDescription="Requests sent from the material pages will appear here."
            />
            {data && data.pageCount > 1 ? (
              <TablePagination page={data.page} pageCount={data.pageCount} total={data.total} pageSize={data.pageSize} onPage={state.setPage} />
            ) : null}
          </Card>

          <Card
            title={selected ? selected.reference : "Select an inquiry"}
            description={selected ? `${lineLabels[selected.line]} · ${requestLabels[selected.requestType]}` : undefined}
            actions={selected ? <Badge tone={statusTones[selected.status]}>{selected.status.replace(/([a-z])([A-Z])/g, "$1 $2")}</Badge> : undefined}
          >
            {!selectedId ? (
              <EmptyState title="Open an inquiry" description="Choose a row on the left to read the brief and attachments." />
            ) : detail.loading && !selected ? (
              <Loading label="Loading inquiry…" />
            ) : !selected ? (
              <p className="rv-error-text">This inquiry could not be loaded.</p>
            ) : (
              <div className="inquiry-detail">
                <KeyValue entries={[
                  { label: "Contact", value: <>{selected.name}<br /><a href={`mailto:${selected.email}`}>{selected.email}</a></> },
                  { label: "Company", value: selected.company || "—" },
                  { label: "Country", value: countryNameForCode(selected.country, "en") ?? selected.country },
                  { label: "Website", value: selected.website ? <a href={/^https?:\/\//.test(selected.website) ? selected.website : selected.website.startsWith("@") ? `https://instagram.com/${selected.website.slice(1)}` : `https://${selected.website}`} target="_blank" rel="noreferrer noopener">{selected.website}</a> : "—" },
                  { label: "Format / size", value: selected.formatSize || "—" },
                  { label: "Quantity", value: selected.quantity ? quantityLabels[selected.quantity] ?? selected.quantity : "—" },
                  { label: "Materials", value: selected.materialPreference.length ? selected.materialPreference.join(", ") : "—" },
                  { label: "Target date", value: selected.targetDate ? targetDateLabels[selected.targetDate] ?? selected.targetDate : "—" },
                  { label: "Currency", value: selected.currency || "—" },
                  { label: "Source", value: selected.sourcePath || "—" },
                  { label: "Received", value: formatDateTime(selected.createdAt) },
                ]} />

                {selected.shippingAddress ? (
                  <div className="inquiry-detail__block">
                    <h3>Sample shipping address</h3>
                    <p>{selected.shippingAddress}</p>
                  </div>
                ) : null}

                <div className="inquiry-detail__block">
                  <h3>Brief</h3>
                  <p className="inquiry-detail__message">{selected.message}</p>
                </div>

                <div className="inquiry-detail__block">
                  <h3>Attachments</h3>
                  {attachments.length ? (
                    <ul className="inquiry-attachments">
                      {attachments.map((media) => (
                        <li key={media.id}>
                          <a href={`/api/admin/material-inquiries/${selected.id}/media/${media.id}`} target="_blank" rel="noreferrer noopener">{media.originalName}</a>
                          <span>{media.mimeType} · {formatNumber(Math.round(media.size / 1024))} KB</span>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="rv-hint">No attachments.</p>}
                </div>

                <div className="inquiry-detail__block inquiry-detail__form">
                  <h3>Follow-up</h3>
                  <Field label="Status" inputId="inquiry-status">
                    <Select id="inquiry-status" value={status} onChange={(value) => setStatus(value as InquiryStatus)} options={statusOptions} ariaLabel="Inquiry status" />
                  </Field>
                  <div className="inquiry-detail__quote">
                    <Field label="Quote amount" inputId="inquiry-quote">
                      <TextInput id="inquiry-quote" type="number" min="0" step="0.01" value={quoteAmount} onChange={setQuoteAmount} placeholder="Optional" />
                    </Field>
                    <Field label="Currency" inputId="inquiry-quote-currency">
                      <Select id="inquiry-quote-currency" value={quoteCurrency} onChange={setQuoteCurrency} options={[{ value: "USD", label: "USD" }, { value: "IDR", label: "IDR" }]} ariaLabel="Quote currency" />
                    </Field>
                  </div>
                  {quoteAmount.trim() ? <p className="rv-hint">Quote shown: {formatCurrency(Number(quoteAmount), quoteCurrency)}</p> : null}
                  <Field label="Internal notes" inputId="inquiry-notes" hint="Not visible to the customer.">
                    <TextArea id="inquiry-notes" rows={4} value={notes} onChange={setNotes} maxLength={4000} />
                  </Field>
                  <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save follow-up"}</Button>
                  <Field label="Reply to the customer" inputId="inquiry-reply" hint="Sends an email from the store address. The reply is not stored in the inquiry.">
                    <TextArea id="inquiry-reply" rows={4} value={reply} onChange={setReply} maxLength={4000} placeholder="Write the reply that will be emailed to the customer…" />
                  </Field>
                  <Button onClick={sendReply} disabled={sendingReply || reply.trim().length < 2}>{sendingReply ? "Sending…" : "Send reply"}</Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
