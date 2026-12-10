import { strict as assert } from "node:assert";
import { test } from "node:test";
import { detectInquiryFile, materialInquiryReference } from "./inquiries.validation";

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const pdf = Buffer.from("%PDF-1.7\n%test", "ascii");
const gif = Buffer.from("GIF89a....", "ascii");
const text = Buffer.from("not an attachment", "ascii");

test("inquiry references are readable and unique", () => {
  const first = materialInquiryReference(new Date("2026-12-10T09:00:00Z"));
  const second = materialInquiryReference(new Date("2026-12-10T09:00:00Z"));
  assert.match(first, /^MI-261210-[0-9A-F]{6}$/);
  assert.notEqual(first, second);
});

test("inquiry attachments accept images and PDF only", () => {
  assert.equal(detectInquiryFile(png)?.mimeType, "image/png");
  assert.equal(detectInquiryFile(jpeg)?.mimeType, "image/jpeg");
  assert.equal(detectInquiryFile(pdf)?.mimeType, "application/pdf");
  assert.equal(detectInquiryFile(gif), null);
  assert.equal(detectInquiryFile(text), null);
});

test("renamed files are rejected by their signature, not their name", () => {
  const html = Buffer.from("<html><script>alert(1)</script></html>", "ascii");
  assert.equal(detectInquiryFile(html), null);
});
