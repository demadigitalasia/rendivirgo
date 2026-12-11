"use client";

import { trackEvent } from "@/lib/analytics";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CountryDropdown } from "@/components/country-dropdown";

type LineKey = "DialPrecision" | "Architectural";
type RequestType = "SampleKit" | "Quotation" | "Question";

const requestTypes: Array<{ value: RequestType; label: string; hint: string }> = [
  { value: "SampleKit", label: "Sample kit", hint: "A small set of pieces to assess before specifying." },
  { value: "Quotation", label: "Quotation", hint: "A price and lead time for a defined format and quantity." },
  { value: "Question", label: "Question", hint: "Ask about a material, size, finish or process." },
];

const quantities = [
  { value: "", label: "Not decided" },
  { value: "Range1to10", label: "1–10" },
  { value: "Range10to50", label: "10–50" },
  { value: "Range50to250", label: "50–250" },
  { value: "Range250plus", label: "250+" },
];

const targetDates = [
  { value: "", label: "Not decided" },
  { value: "ASAP", label: "As soon as possible" },
  { value: "OneToThreeMonths", label: "1–3 months" },
  { value: "ThreeToSixMonths", label: "3–6 months" },
  { value: "Unknown", label: "I need advice" },
];

const currencies = [
  { value: "", label: "Not decided" },
  { value: "USD", label: "USD" },
  { value: "IDR", label: "IDR" },
];

const materials = ["Agate", "Jasper", "Petrified wood", "Palm root", "Fossil coral", "Not sure"];

const MAX_FILES = 5;
const MAX_FILE_BYTES = 6 * 1024 * 1024;

export function MaterialInquiryForm({ line }: { line: LineKey }) {
  const isDial = line === "DialPrecision";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [country, setCountry] = useState("");
  const [requestType, setRequestType] = useState<RequestType>("SampleKit");
  const [formatSize, setFormatSize] = useState("");
  const [quantity, setQuantity] = useState("");
  const [materialPreference, setMaterialPreference] = useState<string[]>([]);
  const [targetDate, setTargetDate] = useState("");
  const [currency, setCurrency] = useState("");
  const [message, setMessage] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [consent, setConsent] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [reference, setReference] = useState("");
  const submissionKey = useRef<string | null>(null);

  const toggleMaterial = (material: string) => {
    setMaterialPreference((current) => current.includes(material)
      ? current.filter((entry) => entry !== material)
      : [...current, material]);
  };

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    setFileError("");
    const incoming = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!incoming.length) return;
    if (files.length + incoming.length > MAX_FILES) {
      setFileError(`Add no more than ${MAX_FILES} files.`);
      return;
    }
    const tooLarge = incoming.find((file) => file.size > MAX_FILE_BYTES);
    if (tooLarge) {
      setFileError(`${tooLarge.name} is larger than 6 MB.`);
      return;
    }
    setFiles((current) => [...current, ...incoming]);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (requestType === "SampleKit" && shippingAddress.trim().length < 10) {
      setError("Add the address where the sample kit should be sent.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Tell us a little about the material, format or project.");
      return;
    }

    submissionKey.current ??= crypto.randomUUID();
    setStatus("sending");
    try {
      const payload = {
        submissionKey: submissionKey.current,
        line,
        name: name.trim(),
        email: email.trim(),
        company: company.trim() || undefined,
        website: website.trim() || undefined,
        country,
        requestType,
        formatSize: formatSize.trim() || undefined,
        quantity: quantity || undefined,
        materialPreference,
        targetDate: targetDate || undefined,
        currency: currency || undefined,
        message: message.trim(),
        shippingAddress: requestType === "SampleKit" ? shippingAddress.trim() : undefined,
        sourcePath: window.location.pathname,
        consent,
        websiteTrap,
      };
      const body = new FormData();
      body.set("payload", JSON.stringify(payload));
      files.forEach((file) => body.append("media", file));

      const response = await fetch("/api/material-inquiries", { method: "POST", body });
      const result = await response.json().catch(() => null) as { ok?: boolean; reference?: string; message?: string | string[] } | null;
      if (!response.ok || result?.ok !== true) {
        const detail = Array.isArray(result?.message) ? result?.message.join(" ") : result?.message;
        throw new Error(detail || "Your request could not be sent. Please try again.");
      }

      const nextReference = result.reference ?? "";
      setReference(nextReference);
      setStatus("success");
      trackEvent("generate_lead", { line, request_type: requestType });
      if (requestType === "SampleKit") trackEvent("request_sample", { line });
    } catch (caught) {
      setStatus("idle");
      setError(caught instanceof Error ? caught.message : "Your request could not be sent. Please try again.");
    }
  };

  if (status === "success") {
    return (
      <section className="page-container lapidary-form lapidary-form-success materials-inquiry" id="inquiry" aria-live="polite">
        <span className="lapidary-form-success__mark" aria-hidden="true">✓</span>
        <p className="lapidary-eyebrow">REQUEST RECEIVED</p>
        <h2>Thank you, {name.split(" ")[0] || "there"}.</h2>
        <p>
          Your reference is <strong>{reference}</strong>. The studio will review your request and reply by email. Nothing is
          charged through this form.
        </p>
        <button className="lapidary-button lapidary-form-success__copy" type="button"
          onClick={() => void navigator.clipboard?.writeText(reference).catch(() => undefined)}>
          Copy reference
        </button>
      </section>
    );
  }

  return (
    <section className="page-container materials-inquiry" id="inquiry">
      <div className="materials-section-heading">
        <div>
          <p className="lapidary-eyebrow">REQUEST</p>
          <h2>{isDial ? "Start with the format." : "Start with the project."}</h2>
        </div>
        <p>
          {isDial
            ? "Tell us the size, thickness and quantity you have in mind. If it is not decided yet, say so; the studio will reply with what is possible."
            : "Tell us the space, the material direction and the timeline. Sample boxes are prepared for active projects."}
        </p>
      </div>

      <form className="lapidary-form materials-inquiry__form" onSubmit={submit} noValidate>
        <div className="lapidary-form__section">
          <h2>1. Contact</h2>
          <div className="lapidary-form__grid">
            <label>Full name<input autoComplete="name" required minLength={2} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} /></label>
            <label>Email address<input type="email" autoComplete="email" required maxLength={200} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <div className="lapidary-contact-country">
              <span className="lapidary-form__field-label">Country</span>
              <CountryDropdown id="inquiry-country" value={country} onChange={setCountry} ariaLabel="Country"
                searchPlaceholder="Search countries…" emptyMessage="No country found." placeholder="Choose a country" name="country" required />
            </div>
            <label>Company or studio (optional)<input autoComplete="organization" maxLength={160} value={company} onChange={(event) => setCompany(event.target.value)} /></label>
            <label className="lapidary-form__full">Website or Instagram (optional)<input maxLength={200} value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="https:// or @studio" /></label>
          </div>
        </div>

        <div className="lapidary-form__section">
          <h2>2. What you need</h2>
          <div className="lapidary-form__grid">
            <label className="lapidary-form__full">Request type
              <select value={requestType} onChange={(event) => setRequestType(event.target.value as RequestType)} required>
                {requestTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
              </select>
              <small>{requestTypes.find((type) => type.value === requestType)?.hint}</small>
            </label>
            <label>Format and size<input maxLength={200} value={formatSize} onChange={(event) => setFormatSize(event.target.value)}
              placeholder={isDial ? "e.g. Ø 32 mm wafer, 2.5 mm thick" : "e.g. 180 × 60 × 2 cm slab"} /></label>
            <label>Quantity<select value={quantity} onChange={(event) => setQuantity(event.target.value)}>
              {quantities.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select></label>
            <label>Target date<select value={targetDate} onChange={(event) => setTargetDate(event.target.value)}>
              {targetDates.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select></label>
            <label>Currency<select value={currency} onChange={(event) => setCurrency(event.target.value)}>
              {currencies.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select></label>
            <fieldset className="materials-inquiry__materials lapidary-form__full">
              <legend>Material preference (optional)</legend>
              <div>
                {materials.map((material) => (
                  <label key={material} className="materials-inquiry__check">
                    <input type="checkbox" checked={materialPreference.includes(material)} onChange={() => toggleMaterial(material)} />
                    <span>{material}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {requestType === "SampleKit" ? (
              <label className="lapidary-form__full">Shipping address for the sample
                <textarea rows={3} maxLength={1000} value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)}
                  placeholder="Street, city, postcode, country" required />
                <small>We confirm the contents and shipping before anything is sent.</small>
              </label>
            ) : null}
          </div>
        </div>

        <div className="lapidary-form__section">
          <h2>3. Your brief</h2>
          <div className="lapidary-form__grid">
            <label className="lapidary-form__full">What are you making or specifying?
              <textarea rows={6} required minLength={10} maxLength={8000} value={message} onChange={(event) => setMessage(event.target.value)}
                placeholder={isDial ? "Watch dial, knife scales, inlay, pen… and anything the studio should know." : "The project, the room, the material direction, and what needs to be confirmed on site."} />
            </label>
            <div className="lapidary-form__full materials-inquiry__files">
              <span className="lapidary-form__field-label">Drawings or reference photos (optional)</span>
              <p>Up to {MAX_FILES} files, 6 MB each. JPEG, PNG, WebP, AVIF or PDF.</p>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,application/pdf" onChange={addFiles} />
              {fileError ? <p className="lapidary-form__error" role="alert">{fileError}</p> : null}
              {files.length ? (
                <ul className="materials-inquiry__file-list">
                  {files.map((file, index) => (
                    <li key={`${file.name}-${index}`}>
                      <span>{file.name}</span>
                      <button type="button" onClick={() => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${file.name}`}>Remove</button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </div>

        <label className="lapidary-form__honeypot" aria-hidden="true">Company website<input name="company_website" tabIndex={-1} autoComplete="off" value={websiteTrap} onChange={(event) => setWebsiteTrap(event.target.value)} /></label>
        <label className="lapidary-form__consent">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />
          <span>
            I agree that RENDI VIRGO may use these details and attachments to answer this request. Read our{" "}
            <a href="/privacy-policy">Privacy Policy</a>. No payment is taken through this form.
          </span>
        </label>

        {error ? <p className="lapidary-form__error" role="alert">{error}</p> : null}
        <button className="lapidary-button lapidary-form__submit" type="submit" disabled={status === "sending" || !consent}>
          {status === "sending" ? "Sending…" : "Send the request"}
        </button>
        <p className="lapidary-form__privacy">Attachments are stored privately and shared only with the studio team.</p>
      </form>
    </section>
  );
}
