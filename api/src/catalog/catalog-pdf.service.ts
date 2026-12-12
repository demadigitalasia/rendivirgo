import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import PDFDocument from "pdfkit";
import sharp from "sharp";
import SVGtoPDF from "svg-to-pdfkit";
import { readFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import type { RoughMaterial } from "../../generated/prisma";
import type { ProductWithRelations } from "./products.service";
import type { WholesaleMinimums } from "../orders/wholesale-minimums";

// ------------------------------------------------------------------ layout
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 40;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const COLUMNS = 3;
const GUTTER_X = 14;
const GUTTER_Y = 16;
const CELL_WIDTH = (CONTENT_WIDTH - GUTTER_X * (COLUMNS - 1)) / COLUMNS;
const IMAGE_SIZE = CELL_WIDTH;
const CELL_TEXT_HEIGHT = 58;
const CELL_HEIGHT = IMAGE_SIZE + CELL_TEXT_HEIGHT;

// Catalogue pages flow: sections follow each other, a new one starts on a fresh page only when it does not fit.
const FLOW_TOP = 86;
const FLOW_BOTTOM = PAGE_HEIGHT - 52;
const SECTION_HEADER_HEIGHT = 110;
const SECTION_SPACING = 20;
const ROUGH_SECTION_THRESHOLD = 12;

// Pixels for a cell photo: ~250 dpi at print size, small enough to keep the file light.
const IMAGE_PIXELS = 560;

// ------------------------------------------------------------------ palette (matches the storefront)
const INK = "#1c201d";
const MUTED = "#6b7069";
const FOREST = "#103b2c";
const FOREST_DEEP = "#08261d";
const BRONZE = "#b08a53";
const LINE = "#ddd7cb";
const PAPER = "#fbfaf6";
const PHOTO_BG = "#ebe7dc";
const IVORY = "#f7f4ee";
const IVORY_MUTED = "#a9b8ae";

const DISPLAY = "Times-Roman";
const DISPLAY_ITALIC = "Times-Italic";
const BODY = "Helvetica";
const BODY_BOLD = "Helvetica-Bold";

const SITE = "rendivirgo.com";
const EMAIL = "info@rendivirgo.com";

const MAX_ASSET_BYTES = 12 * 1024 * 1024;
const MAX_DATA_URL_LENGTH = 16 * 1024 * 1024;

export type CatalogKind = "retail" | "wholesale" | "rough";

/** One photo cell in the catalogue, whatever it was made from. */
export type CatalogEntry = {
  id: string;
  name: string;
  section: { key: string; name: string; order: number };
  imageUrl?: string;
  /** Material and origin, in muted type under the name. */
  detail: string;
  /** Size, weight, pack size or availability. */
  specs: string;
  /** Formatted price, or null when prices are left out. */
  price: string | null;
  sku: string;
  /** Short label on the photo, such as stock on hand. */
  badge?: string;
};

type Edition = {
  kind: CatalogKind;
  eyebrow: string;
  title: string;
  subtitle: string;
  countLabel: string;
  noun: [string, string];
  notes: Array<[string, string]>;
};

export type RoughTerms = { minimumKg: number; maxTypes: number };

type Section = {
  name: string;
  entries: CatalogEntry[];
  startPage: number;
};

type Block = { kind: "header"; section: Section; index: number; y: number } | { kind: "row"; entries: CatalogEntry[]; y: number };
type FlowPage = { sectionName: string; blocks: Block[] };

type PreparedImage = { kind: "raster"; buffer: Buffer } | { kind: "svg"; svg: string } | null;

@Injectable()
export class CatalogPdfService {
  private readonly logger = new Logger(CatalogPdfService.name);
  private readonly publicApiOrigin: string;
  private readonly assetRoots: string[];

  constructor(config: ConfigService) {
    const publicApiUrl = config.get<string>("PUBLIC_API_URL") ?? "http://localhost:4000";
    try {
      this.publicApiOrigin = new URL(publicApiUrl).origin;
    } catch {
      this.publicApiOrigin = "http://localhost:4000";
    }

    const uploadDir = resolve(join(process.cwd(), config.get<string>("UPLOAD_DIR") ?? "uploads"));
    this.assetRoots = [
      resolve(process.cwd(), "public"),
      resolve(process.cwd(), "..", "public"),
      uploadDir,
    ];
  }

  // ------------------------------------------------------------------ entry points

  /** Retail catalogue: web prices for pieces sold on the storefront. */
  retail(products: ProductWithRelations[], includePrice: boolean) {
    const entries = products.map((product) =>
      this.productEntry(product, includePrice ? this.money(product.currency, Number(product.price)) : null, false),
    );
    return this.generate(entries, {
      kind: "retail",
      eyebrow: "CATALOGUE",
      title: "The Collection",
      subtitle: "Natural gemstones, cut and selected in Indonesia",
      countLabel: "PIECES",
      noun: ["piece", "pieces"],
      notes: [
        [
          "About these pieces",
          `Every stone in this catalogue is a natural piece, photographed individually. Unique pieces are one of a kind: once sold, they are gone. This edition lists ${entries.length} pieces available as of ${this.editionDate()}.`,
        ],
        [
          "How to order",
          `Quote the SKU printed under each photo and contact us at ${EMAIL}, or order directly at ${SITE}. ${includePrice ? "Prices are in USD and exclude shipping." : "Prices are available on request."} Prices and availability are subject to change.`,
        ],
      ],
    });
  }

  /** Wholesale catalogue: trade prices per selling unit for finished stones. */
  wholesale(products: ProductWithRelations[], includePrice: boolean, minimums: WholesaleMinimums) {
    const entries = products.map((product) => this.productEntry(product, includePrice ? this.wholesalePrice(product) : null, true));
    const minimum = `USD ${this.number(minimums.minimumSubtotalUsd)} or ${this.number(minimums.minimumPieces)} pieces`;
    return this.generate(entries, {
      kind: "wholesale",
      eyebrow: "WHOLESALE CATALOGUE",
      title: "Trade Collection",
      subtitle: "Finished Indonesian stones for retailers, designers and makers",
      countLabel: "PRODUCTS",
      noun: ["product", "products"],
      notes: [
        [
          "Wholesale terms",
          `${includePrice ? "Prices are wholesale prices in USD per selling unit, excluding shipping. " : "Wholesale prices are available on request. "}The minimum order is ${minimum}. Prices and availability are subject to change; this edition reflects stock as of ${this.editionDate()}.`,
        ],
        [
          "How to order",
          `Approved trade accounts order online at ${SITE}/wholesale. New buyers can apply for a trade account there, or quote the SKUs from this catalogue to ${EMAIL}.${includePrice ? " These prices are for trade buyers only." : ""}`,
        ],
      ],
    });
  }

  /** Rough material catalogue: price per kilogram and stock on hand. */
  rough(materials: RoughMaterial[], includePrice: boolean, terms: RoughTerms) {
    // A short list reads better on shared pages; split by stone type only once it is long.
    const byType = materials.length >= ROUGH_SECTION_THRESHOLD;
    const entries: CatalogEntry[] = materials.map((material) => {
      const stoneType = this.titleCase(material.stoneType) || "Rough material";
      const availableKg = material.availableKg === null ? null : Number(material.availableKg);
      return {
        id: material.id,
        name: this.clean(material.name),
        section: byType ? { key: stoneType.toLowerCase(), name: stoneType, order: 0 } : { key: "all", name: "Rough Materials", order: 0 },
        imageUrl: material.images[0],
        detail: [stoneType, this.formatOrigin(material.origin)].filter(Boolean).join(" · "),
        specs: this.clean(material.sizeNotes) || (availableKg === null ? "Availability on request" : `${this.number(availableKg)} kg available`),
        price: includePrice ? `${this.money("USD", Number(material.pricePerKg))} / kg` : null,
        sku: this.clean(material.sku),
        badge: availableKg !== null && availableKg > 0 ? `${this.number(availableKg)} KG AVAILABLE` : undefined,
      };
    });
    return this.generate(entries, {
      kind: "rough",
      eyebrow: "ROUGH MATERIAL CATALOGUE",
      title: "Rough Materials",
      subtitle: "Indonesian rough stone, sold by the kilogram",
      countLabel: "MATERIALS",
      noun: ["material", "materials"],
      notes: [
        [
          "Order terms",
          `${includePrice ? "Prices are in USD per kilogram, excluding shipping. " : "Prices per kilogram are available on request. "}The minimum order is ${this.number(terms.minimumKg)} kg, combining at most ${terms.maxTypes} material types. Availability is as of ${this.editionDate()} and is subject to change.`,
        ],
        [
          "How to order",
          `Request a quotation at ${SITE}/wholesale/rough, or send the SKUs and quantities you need to ${EMAIL}. Every lot is natural material; colour and size vary within a lot.`,
        ],
      ],
    });
  }

  // ------------------------------------------------------------------ document

  private async generate(entries: CatalogEntry[], edition: Edition): Promise<Buffer> {
    const document = new PDFDocument({
      size: "A4",
      margin: 0,
      autoFirstPage: false,
      compress: true,
      info: { Title: `Rendi Virgo - ${edition.title}`, Author: "Rendi Virgo" },
    });
    const chunks: Buffer[] = [];
    document.on("data", (chunk: Buffer | Uint8Array) => chunks.push(Buffer.from(chunk)));
    const finished = new Promise<Buffer>((resolvePromise, reject) => {
      document.on("end", () => resolvePromise(Buffer.concat(chunks)));
      document.on("error", reject);
    });

    const sections = this.buildSections(entries);
    const pages = this.layout(sections);
    const totalPages = 2 + pages.length;
    const date = this.editionDate();
    const footer = `Rendi Virgo  ·  ${edition.title}, ${date}  ·  ${SITE}`;
    const [logoWhite, logoColor] = await Promise.all([
      this.readBrandAsset("rendi-virgo-flat-ivory.png"),
      this.readBrandAsset("rendi-virgo-flat-green.png"),
    ]);

    // Prepare photos up front, a few at a time, so drawing stays synchronous.
    const images = await this.prepareImages(entries);

    this.drawCover(document, edition, entries, sections.length, date, images, logoWhite);
    this.drawContents(document, edition, sections, totalPages, footer);

    pages.forEach((page, pageIndex) => {
      document.addPage({ size: "A4", margin: 0 });
      document.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT).fill(PAPER);
      this.drawRunningHeader(document, page.sectionName, logoColor);
      for (const block of page.blocks) {
        if (block.kind === "header") {
          this.drawSectionOpener(document, edition, block.section, block.index, block.y);
          continue;
        }
        block.entries.forEach((entry, column) => {
          const x = MARGIN + column * (CELL_WIDTH + GUTTER_X);
          this.drawCell(document, entry, images.get(entry.id) ?? null, x, block.y);
        });
      }
      this.drawFooter(document, pageIndex + 3, totalPages, footer);
    });

    document.end();
    return finished;
  }

  private buildSections(entries: CatalogEntry[]): Section[] {
    const groups = new Map<string, { name: string; order: number; entries: CatalogEntry[] }>();
    for (const entry of entries) {
      const group = groups.get(entry.section.key) ?? { name: entry.section.name, order: entry.section.order, entries: [] };
      group.entries.push(entry);
      groups.set(entry.section.key, group);
    }
    return [...groups.values()]
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
      .map((group) => ({ name: this.clean(group.name), entries: group.entries, startPage: 0 }));
  }

  /** Place section headers and photo rows on pages, and record where each section starts. */
  private layout(sections: Section[]): FlowPage[] {
    const pages: FlowPage[] = [];
    let page: FlowPage | null = null;
    let y = FLOW_TOP;
    const newPage = (sectionName: string) => {
      page = { sectionName, blocks: [] };
      pages.push(page);
      y = FLOW_TOP;
      return page;
    };

    sections.forEach((section, index) => {
      // A header needs at least one row of photos under it on the same page.
      let current: FlowPage = page ?? newPage(section.name);
      const gap = current.blocks.length ? SECTION_SPACING : 0;
      if (y + gap + SECTION_HEADER_HEIGHT + CELL_HEIGHT > FLOW_BOTTOM) {
        current = newPage(section.name);
      } else {
        y += gap;
      }
      section.startPage = pages.length + 2;
      current.blocks.push({ kind: "header", section, index, y });
      y += SECTION_HEADER_HEIGHT;

      for (let start = 0; start < section.entries.length; start += COLUMNS) {
        if (y + CELL_HEIGHT > FLOW_BOTTOM) current = newPage(section.name);
        current.blocks.push({ kind: "row", entries: section.entries.slice(start, start + COLUMNS), y });
        y += CELL_HEIGHT + GUTTER_Y;
      }
    });
    return pages;
  }

  // ------------------------------------------------------------------ cover & contents

  private drawCover(
    document: PDFKit.PDFDocument,
    edition: Edition,
    entries: CatalogEntry[],
    sectionCount: number,
    date: string,
    images: Map<string, PreparedImage>,
    logo: Buffer | null,
  ) {
    document.addPage({ size: "A4", margin: 0 });
    document.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT).fill(FOREST_DEEP);

    if (logo) {
      document.image(logo, (PAGE_WIDTH - 220) / 2, 52, { width: 220 });
    } else {
      document.fillColor(IVORY).font(DISPLAY).fontSize(22).text("RENDI VIRGO", 0, 66, { width: PAGE_WIDTH, align: "center", characterSpacing: 4 });
    }

    // Photo mosaic: one photo per section first, then fill with the rest.
    const picks = this.pickCoverEntries(entries, images);
    const gap = 6;
    const cell = (CONTENT_WIDTH - gap * 2) / 3;
    const mosaicTop = 150;
    picks.forEach((entry, index) => {
      const x = MARGIN + (index % 3) * (cell + gap);
      const y = mosaicTop + Math.floor(index / 3) * (cell + gap);
      this.drawPhoto(document, images.get(entry.id) ?? null, x, y, cell, "#123a2d");
    });

    const rows = Math.ceil(picks.length / 3);
    const textTop = mosaicTop + (rows ? rows * cell + (rows - 1) * gap : 0) + 44;
    document.fillColor(BRONZE).font(BODY).fontSize(8).text(edition.eyebrow, MARGIN, textTop, { characterSpacing: 2.4, lineBreak: false });
    document.fillColor(IVORY).font(DISPLAY).fontSize(42).text(edition.title, MARGIN, textTop + 16, { lineBreak: false });
    document.fillColor(IVORY_MUTED).font(DISPLAY_ITALIC).fontSize(14).text(edition.subtitle, MARGIN, textTop + 66, { lineBreak: false });

    const metaTop = PAGE_HEIGHT - 150;
    document.moveTo(MARGIN, metaTop).lineTo(PAGE_WIDTH - MARGIN, metaTop).lineWidth(0.6).strokeColor("#2c5446").stroke();
    const meta: Array<[string, string]> = [
      [edition.countLabel, String(entries.length)],
      edition.kind === "rough"
        ? ["STONE TYPES", String(new Set(entries.map((entry) => entry.detail.split(" · ")[0])).size)]
        : ["CATEGORIES", String(sectionCount)],
      ["EDITION", date],
    ];
    const metaWidth = CONTENT_WIDTH / meta.length;
    meta.forEach(([label, value], index) => {
      const x = MARGIN + index * metaWidth;
      document.fillColor(IVORY_MUTED).font(BODY).fontSize(7).text(label, x, metaTop + 18, { characterSpacing: 1.6, lineBreak: false });
      document.fillColor(IVORY).font(DISPLAY).fontSize(20).text(value, x, metaTop + 32, { lineBreak: false });
    });

    document.fillColor(IVORY_MUTED).font(BODY).fontSize(8).text(`${SITE}   ·   ${EMAIL}`, MARGIN, PAGE_HEIGHT - 52, { lineBreak: false });
  }

  private drawContents(document: PDFKit.PDFDocument, edition: Edition, sections: Section[], totalPages: number, footer: string) {
    document.addPage({ size: "A4", margin: 0 });
    document.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT).fill(PAPER);

    document.fillColor(BRONZE).font(BODY).fontSize(8).text("CONTENTS", MARGIN, 96, { characterSpacing: 2.4, lineBreak: false });
    document.fillColor(FOREST).font(DISPLAY).fontSize(34).text("In this edition", MARGIN, 112, { lineBreak: false });
    document.moveTo(MARGIN, 166).lineTo(MARGIN + 60, 166).lineWidth(1.5).strokeColor(BRONZE).stroke();

    // One column for a short list; two columns with tighter rows when there are many sections.
    const listTop = 196;
    const listBottom = PAGE_HEIGHT - 230;
    const listColumns = sections.length > 9 ? 2 : 1;
    const perColumn = Math.ceil(sections.length / listColumns);
    const rowHeight = Math.max(22, Math.min(42, (listBottom - listTop) / Math.max(1, perColumn)));
    const nameSize = rowHeight >= 36 ? 17 : rowHeight >= 28 ? 14 : 12;
    const columnGap = 30;
    const listWidth = (CONTENT_WIDTH - (listColumns - 1) * columnGap) / listColumns;
    sections.forEach((section, index) => {
      const x = MARGIN + Math.floor(index / perColumn) * (listWidth + columnGap);
      const y = listTop + (index % perColumn) * rowHeight;
      const right = x + listWidth;
      const nameY = y + (rowHeight - nameSize) / 2 - 4;
      const smallY = nameY + nameSize * 0.3;
      const count = this.count(section.entries.length, edition.noun);

      document.fillColor(BRONZE).font(BODY).fontSize(8.5).text(String(index + 1).padStart(2, "0"), x, smallY, { lineBreak: false });
      document.fillColor(FOREST).font(BODY).fontSize(8.5).text(`p. ${section.startPage}`, right - 50, smallY, { width: 50, align: "right", lineBreak: false });
      if (listColumns === 1) {
        document.fillColor(MUTED).font(BODY).fontSize(8.5).text(count, x + 260, smallY, { lineBreak: false });
        document.font(DISPLAY).fontSize(nameSize);
        document.fillColor(FOREST).text(this.fit(document, section.name, 216), x + 30, nameY, { lineBreak: false });
      } else {
        // Narrow column: just the number follows the name, in small type.
        const shortCount = String(section.entries.length);
        document.font(BODY).fontSize(7.5);
        const countWidth = document.widthOfString(shortCount) + 8;
        document.font(DISPLAY).fontSize(nameSize);
        const name = this.fit(document, section.name, listWidth - 30 - 56 - countWidth);
        document.fillColor(FOREST).text(name, x + 30, nameY, { lineBreak: false });
        const nameEnd = x + 30 + document.widthOfString(name) + 8;
        document.fillColor(MUTED).font(BODY).fontSize(7.5).text(shortCount, nameEnd, smallY + 0.5, { lineBreak: false });
      }
      document.moveTo(x, y + rowHeight - 6).lineTo(right, y + rowHeight - 6).lineWidth(0.5).strokeColor(LINE).stroke();
    });

    const notesTop = listTop + perColumn * rowHeight + 34;
    const columnWidth = (CONTENT_WIDTH - 30) / 2;
    edition.notes.forEach(([title, body], index) => {
      const x = MARGIN + index * (columnWidth + 30);
      document.fillColor(FOREST).font(DISPLAY).fontSize(14).text(title, x, notesTop, { width: columnWidth, lineBreak: false });
      document.fillColor(INK).font(BODY).fontSize(9).text(body, x, notesTop + 24, { width: columnWidth, lineGap: 4 });
    });

    this.drawFooter(document, 2, totalPages, footer);
  }

  // ------------------------------------------------------------------ catalogue pages

  private drawRunningHeader(document: PDFKit.PDFDocument, sectionName: string, logo: Buffer | null) {
    if (logo) {
      document.image(logo, MARGIN, 31, { height: 22 });
    } else {
      document.fillColor(FOREST).font(DISPLAY).fontSize(12).text("RENDI VIRGO", MARGIN, 36, { characterSpacing: 2, lineBreak: false });
    }
    document.fillColor(MUTED).font(BODY).fontSize(7.5).text(sectionName.toUpperCase(), PAGE_WIDTH - MARGIN - 250, 40, {
      width: 250,
      align: "right",
      characterSpacing: 1.4,
      lineBreak: false,
    });
    document.moveTo(MARGIN, 64).lineTo(PAGE_WIDTH - MARGIN, 64).lineWidth(0.5).strokeColor(LINE).stroke();
  }

  private drawSectionOpener(document: PDFKit.PDFDocument, edition: Edition, section: Section, index: number, top: number) {
    const label = edition.kind === "rough" ? (section.name === "Rough Materials" ? "ALL MATERIALS" : `STONE TYPE ${String(index + 1).padStart(2, "0")}`) : `CATEGORY ${String(index + 1).padStart(2, "0")}`;
    document.fillColor(BRONZE).font(BODY).fontSize(8).text(label, MARGIN, top + 10, {
      characterSpacing: 2.4,
      lineBreak: false,
    });
    document.font(DISPLAY).fontSize(34);
    document.fillColor(FOREST).text(this.fit(document, section.name, CONTENT_WIDTH), MARGIN, top + 24, { lineBreak: false });
    document.fillColor(MUTED).font(DISPLAY_ITALIC).fontSize(12).text(this.count(section.entries.length, edition.noun), MARGIN, top + 66, { lineBreak: false });
    document.moveTo(MARGIN, top + 90).lineTo(MARGIN + 60, top + 90).lineWidth(1.5).strokeColor(BRONZE).stroke();
  }

  private drawCell(document: PDFKit.PDFDocument, entry: CatalogEntry, image: PreparedImage, x: number, y: number) {
    this.drawPhoto(document, image, x, y, IMAGE_SIZE, PHOTO_BG);

    if (entry.badge) {
      document.font(BODY_BOLD).fontSize(6);
      const label = this.fit(document, entry.badge, IMAGE_SIZE - 28);
      const width = document.widthOfString(label, { characterSpacing: 0.8 }) + 12;
      document.roundedRect(x + 8, y + 8, width, 14, 7).fill(PAPER);
      document.fillColor(FOREST).text(label, x + 14, y + 12.5, { characterSpacing: 0.8, lineBreak: false });
    }

    let textY = y + IMAGE_SIZE + 9;
    document.font(DISPLAY).fontSize(11.5);
    document.fillColor(FOREST).text(this.fit(document, entry.name, CELL_WIDTH), x, textY, { lineBreak: false });
    textY += 16;

    document.font(BODY).fontSize(7.2);
    document.fillColor(MUTED).text(this.fit(document, entry.detail, CELL_WIDTH), x, textY, { lineBreak: false });
    textY += 11;
    document.fillColor(INK).text(this.fit(document, entry.specs, CELL_WIDTH), x, textY, { lineBreak: false });
    textY += 14;

    if (entry.price !== null) {
      document.font(BODY).fontSize(6.5);
      const skuWidth = entry.sku ? document.widthOfString(entry.sku) + 8 : 0;
      document.font(BODY_BOLD).fontSize(9.5);
      document.fillColor(FOREST).text(this.fit(document, entry.price, CELL_WIDTH - skuWidth), x, textY - 1.5, { lineBreak: false });
      document.fillColor(MUTED).font(BODY).fontSize(6.5).text(entry.sku, x, textY, { width: CELL_WIDTH, align: "right", lineBreak: false });
    } else {
      document.fillColor(MUTED).font(BODY).fontSize(6.8).text(entry.sku ? `SKU ${entry.sku}` : "", x, textY, { lineBreak: false });
    }
  }

  private drawPhoto(document: PDFKit.PDFDocument, image: PreparedImage, x: number, y: number, size: number, background: string) {
    document.rect(x, y, size, size).fill(background);
    if (!image) {
      document.fillColor("#c9c2b2").font(DISPLAY).fontSize(10).text("RENDI VIRGO", x, y + size / 2 - 6, {
        width: size,
        align: "center",
        characterSpacing: 2,
        lineBreak: false,
      });
      return;
    }
    try {
      if (image.kind === "svg") {
        SVGtoPDF(document, image.svg, x, y, { width: size, height: size, preserveAspectRatio: "xMidYMid meet" });
        return;
      }
      document.save();
      document.rect(x, y, size, size).clip();
      document.image(image.buffer, x, y, { cover: [size, size], align: "center", valign: "center" });
      document.restore();
    } catch {
      // A broken image leaves the plain photo background.
    }
  }

  private drawFooter(document: PDFKit.PDFDocument, page: number, totalPages: number, text: string) {
    const y = PAGE_HEIGHT - 34;
    document.moveTo(MARGIN, y - 12).lineTo(PAGE_WIDTH - MARGIN, y - 12).lineWidth(0.5).strokeColor(LINE).stroke();
    document.fillColor(MUTED).font(BODY).fontSize(7).text(text, MARGIN, y, { lineBreak: false });
    document.fillColor(FOREST).font(BODY).fontSize(7).text(`${page} / ${totalPages}`, PAGE_WIDTH - MARGIN - 60, y, { width: 60, align: "right", lineBreak: false });
  }

  // ------------------------------------------------------------------ products → entries

  private productEntry(product: ProductWithRelations, price: string | null, wholesale: boolean): CatalogEntry {
    const unit = String(product.unit ?? "piece");
    const pack = wholesale && product.wholesalePiecesPerUnit && unit !== "piece"
      ? `1 ${unit} = ${this.number(product.wholesalePiecesPerUnit)} pcs`
      : "";
    const quantity = product.stockModel !== "Unique" ? product.stockQuantity ?? 0 : 0;
    return {
      id: product.id,
      name: this.clean(product.name),
      section: { key: product.category.id, name: product.category.name, order: product.category.sortOrder ?? 0 },
      imageUrl: product.images[0]?.url,
      detail: [this.titleCase(product.stoneType), this.formatOrigin(product.origin)].filter(Boolean).join(" · "),
      specs: [pack, this.dimensions(product), this.weight(product)].filter(Boolean).join(" · "),
      price,
      sku: this.clean(product.sku ?? ""),
      badge: quantity > 1 ? `${this.number(quantity)} ${wholesale && unit !== "piece" ? `${unit.toUpperCase()}S ` : ""}AVAILABLE` : undefined,
    };
  }

  /** Effective trade price: the cheapest option's wholesale price, falling back to the product's own. */
  private wholesalePrice(product: ProductWithRelations) {
    const unit = String(product.unit ?? "piece");
    const base = product.wholesalePrice === null ? null : Number(product.wholesalePrice);
    if (product.variants.length) {
      const prices = product.variants
        .map((variant) => (variant.wholesalePrice === null ? base : Number(variant.wholesalePrice)))
        .filter((value): value is number => value !== null && Number.isFinite(value) && value > 0);
      if (!prices.length) return "Price on request";
      const lowest = Math.min(...prices);
      const varies = prices.some((value) => value !== lowest);
      return `${varies ? "From " : ""}${this.money(product.currency, lowest)} / ${unit}`;
    }
    if (base === null || !Number.isFinite(base) || base <= 0) return "Price on request";
    return `${this.money(product.currency, base)} / ${unit}`;
  }

  // ------------------------------------------------------------------ images

  private pickCoverEntries(entries: CatalogEntry[], images: Map<string, PreparedImage>) {
    const withPhoto = entries.filter((entry) => images.get(entry.id)?.kind === "raster");
    const picks: CatalogEntry[] = [];
    const seen = new Set<string>();
    for (const entry of withPhoto) {
      if (picks.length >= 6) break;
      if (seen.has(entry.section.key)) continue;
      seen.add(entry.section.key);
      picks.push(entry);
    }
    for (const entry of withPhoto) {
      if (picks.length >= 6) break;
      if (!picks.includes(entry)) picks.push(entry);
    }
    // Whole rows only: 6, 3, or none.
    return picks.slice(0, picks.length >= 6 ? 6 : picks.length >= 3 ? 3 : 0);
  }

  private async prepareImages(entries: CatalogEntry[]) {
    const prepared = new Map<string, PreparedImage>();
    const queue = [...entries];
    const worker = async () => {
      for (let entry = queue.shift(); entry; entry = queue.shift()) {
        prepared.set(entry.id, await this.prepareImage(entry.imageUrl));
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    return prepared;
  }

  private async prepareImage(url: string | undefined): Promise<PreparedImage> {
    if (!url) return null;
    const buffer = await this.readAsset(url).catch(() => null);
    if (!buffer) return null;

    const head = buffer.subarray(0, 512).toString("utf8");
    if (/^\s*(<\?xml|<svg[\s>])/i.test(head)) return { kind: "svg", svg: buffer.toString("utf8") };

    try {
      const resized = await sharp(buffer)
        .rotate()
        .resize(IMAGE_PIXELS, IMAGE_PIXELS, { fit: "cover", position: "centre" })
        .flatten({ background: PHOTO_BG })
        .jpeg({ quality: 80, mozjpeg: true })
        .toBuffer();
      return { kind: "raster", buffer: resized };
    } catch (error) {
      const source = url.startsWith("data:") ? "an inline image" : url.slice(0, 120);
      this.logger.warn(`Catalog PDF could not resize ${source}: ${String(error)}`);
      // PDFKit reads only JPEG and PNG; anything else is dropped.
      const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
      const isPng = buffer[0] === 0x89 && buffer[1] === 0x50;
      return isJpeg || isPng ? { kind: "raster", buffer } : null;
    }
  }

  private async readBrandAsset(name: string): Promise<Buffer | null> {
    for (const candidate of [resolve(process.cwd(), "assets", "brand", name), resolve(process.cwd(), "..", "public", "brand", name)]) {
      try {
        return await readFile(candidate);
      } catch {
        // Try the next location.
      }
    }
    return null;
  }

  private async readAsset(url: string): Promise<Buffer | null> {
    if (url.startsWith("data:")) {
      if (!/^data:image\//i.test(url) || url.length > MAX_DATA_URL_LENGTH) return null;
      const [, encoded] = url.split(",", 2);
      if (!encoded) return null;
      const buffer = Buffer.from(encoded, "base64");
      return buffer.length > MAX_ASSET_BYTES ? null : buffer;
    }

    if (/^https?:\/\//i.test(url)) {
      let parsed: URL;
      try {
        parsed = new URL(url);
      } catch {
        return null;
      }
      // Only fetch media from our own uploads origin — blocks SSRF to internal hosts.
      if (parsed.origin !== this.publicApiOrigin || !parsed.pathname.startsWith("/uploads/")) return null;

      try {
        const response = await fetch(parsed, { signal: AbortSignal.timeout(5000), redirect: "error" });
        if (!response.ok) return null;
        const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
        if (!contentType.startsWith("image/")) return null;
        const buffer = Buffer.from(await response.arrayBuffer());
        return buffer.length > MAX_ASSET_BYTES ? null : buffer;
      } catch {
        return null;
      }
    }

    const relative = url.replace(/^\/+/, "").replace(/\\/g, "/");
    if (!relative || relative.includes("..") || relative.includes("\0")) return null;

    for (const root of this.assetRoots) {
      const candidate = resolve(root, relative);
      if (!candidate.startsWith(root + sep)) continue;
      try {
        const buffer = await readFile(candidate);
        return buffer.length > MAX_ASSET_BYTES ? null : buffer;
      } catch {
        // Try the next known application root.
      }
    }
    return null;
  }

  // ------------------------------------------------------------------ text

  private editionDate() {
    return new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  private count(value: number, [one, many]: [string, string]) {
    return `${this.number(value)} ${value === 1 ? one : many}`;
  }

  private money(currency: string, value: number) {
    return `${currency} ${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  private weight(product: ProductWithRelations) {
    const parts: string[] = [];
    const grams = Number(product.weightGram);
    if (Number.isFinite(grams) && grams > 0) parts.push(`${this.number(grams)} g`);
    const carats = Number(product.weightCarat);
    if (product.weightCarat !== null && Number.isFinite(carats) && carats > 0) parts.push(`${this.number(carats)} ct`);
    return parts.join(" · ");
  }

  private dimensions(product: ProductWithRelations) {
    const values = [product.lengthMm, product.widthMm, product.heightMm]
      .map((value) => (value === null || value === undefined ? null : Number(value)))
      .filter((value): value is number => value !== null && Number.isFinite(value) && value > 0);
    return values.length ? `${values.map((value) => this.number(value)).join(" × ")} mm` : "";
  }

  private number(value: number) {
    return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }

  private formatOrigin(value: string | null | undefined) {
    if (!value || /^\s*-+\s*$/.test(value)) return "";
    return this.titleCase(this.clean(value).replace(/\s+-\s+/g, ", "));
  }

  // Shout-case data ("SUMATRA ISLAND") reads better in title case; mixed case is left alone.
  private titleCase(value: string | null | undefined) {
    const text = this.clean(value ?? "");
    if (/^(-+|n\/?a|none|unknown)$/i.test(text)) return "";
    if (!text || text !== text.toUpperCase()) return text;
    return text.toLowerCase().replace(/(^|[\s,/(-])(\p{L})/gu, (_, lead: string, letter: string) => lead + letter.toUpperCase());
  }

  private fit(document: PDFKit.PDFDocument, value: string, width: number) {
    if (document.widthOfString(value) <= width) return value;
    let text = value;
    while (text.length > 1 && document.widthOfString(`${text}...`) > width) text = text.slice(0, -1);
    return `${text.trimEnd()}...`;
  }

  private clean(value: string | number) {
    return String(value).replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
  }
}
