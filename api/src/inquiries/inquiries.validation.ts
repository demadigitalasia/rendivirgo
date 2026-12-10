import { randomBytes } from "node:crypto";
import { detectImageType } from "../uploads/image-validation";

export const INQUIRY_FILE_LIMIT = 5;
export const INQUIRY_FILE_MAX_BYTES = 6 * 1024 * 1024;
export const INQUIRY_FILE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf"] as const;

const DATE_KEY_LENGTH = 6;

/** A short, human-readable reference. The random suffix keeps concurrent submissions distinct. */
export function materialInquiryReference(now: Date = new Date()): string {
  const dateKey = now.toISOString().slice(2, 10).replace(/-/g, "");
  return `MI-${dateKey.slice(0, DATE_KEY_LENGTH)}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

/** Sniffs file signatures; never trusts the client-declared MIME type. */
export function detectInquiryFile(buffer: Buffer): { mimeType: string; extension: string } | null {
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return { mimeType: "application/pdf", extension: ".pdf" };
  }
  const image = detectImageType(buffer);
  if (!image) return null;
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(image.mime)) return null;
  return { mimeType: image.mime, extension: image.extension };
}
