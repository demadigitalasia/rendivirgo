import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, ProductStatus } from "../../generated/prisma";
import { AuditService } from "../audit/audit.service";
import type { AuditContext } from "../common/types/audit-context";
import { paginated, skipTake, type Paginated } from "../common/dto/pagination.dto";
import { slugify, uniqueSlug } from "../common/utils/slug";
import { PrismaService } from "../prisma/prisma.service";
import {
  BulkProductActionDto,
  CatalogPdfQueryDto,
  CreateProductDto,
  ProductQueryDto,
  ProductVariantDto,
  UpdateProductDto,
} from "./dto/product.dto";
import { CatalogPdfService } from "./catalog-pdf.service";
import { readWholesaleMinimums } from "../orders/wholesale-minimums";
import { ROUGH_MAX_TYPES, ROUGH_MINIMUM_KG } from "../rough-materials/rough-materials.quote";
import type { StorefrontLanguage } from "../common/utils/storefront-language";
import { EtsyIntegrationService } from "../etsy/etsy-integration.service";

export const productInclude = {
  category: true,
  images: { orderBy: { sortOrder: "asc" as const } },
  variants: { orderBy: { sortOrder: "asc" as const } },
} satisfies Prisma.ProductInclude;

export const adminProductInclude = {
  ...productInclude,
  // Admin rows only need these summary fields, not the complete Etsy mapping.
  etsyListingMapping: { select: { listingUrl: true, remoteState: true, lastSyncedAt: true, lastError: true } },
  etsySyncJob: { select: { status: true, lastError: true } },
} satisfies Prisma.ProductInclude;

export type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;
export type AdminProductWithRelations = Prisma.ProductGetPayload<{ include: typeof adminProductInclude }>;

const sortMap: Record<string, Prisma.ProductOrderByWithRelationInput[]> = {
  featured: [{ featured: "desc" }, { createdAt: "desc" }],
  newest: [{ createdAt: "desc" }],
  oldest: [{ createdAt: "asc" }],
  "price-asc": [{ price: "asc" }],
  "price-desc": [{ price: "desc" }],
  name: [{ name: "asc" }],
  "weight-desc": [{ weightGram: "desc" }],
};

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly catalogPdf: CatalogPdfService,
    private readonly etsy: EtsyIntegrationService,
  ) {}

  private async assertConditionExists(condition: string) {
    const option = await this.prisma.conditionOption.findUnique({ where: { name: condition }, select: { id: true } });
    if (!option) throw new BadRequestException(`Condition "${condition}" is not configured. Add it in admin conditions first.`);
  }

  // ------------------------------------------------------------ mapping

  toApiProduct(product: ProductWithRelations, language: StorefrontLanguage = "en", includeTranslations = false) {
    const dimensionsMm = {
      length: product.lengthMm ?? 0,
      width: product.widthMm ?? 0,
      height: product.heightMm ?? 0,
    };

    const stockQuantity = product.variants.length
      ? product.variants.reduce((sum, variant) => sum + variant.stockQuantity, 0)
      : product.stockModel === "Unique" ? 1 : (product.stockQuantity ?? 0);
    const webAvailable = product.variants.length
      ? stockQuantity > 0
      : product.stockModel === "Unique" ? product.status === "Published" : stockQuantity > 0;
    const inStock = product.status === "Published" && product.sellOnWeb && webAvailable;

    const idReady = language === "id" && product.idTranslationStatus === "Ready" && Boolean(product.nameId?.trim()) &&
      (!product.description.trim() || Boolean(product.descriptionId?.trim()));
    const categoryIdReady = language === "id" && product.category.idTranslationStatus === "Ready" && Boolean(product.category.nameId?.trim()) &&
      (!product.category.description?.trim() || Boolean(product.category.descriptionId?.trim()));
    return {
      id: product.id,
      slug: product.slug,
      sku: product.sku,
      name: idReady ? product.nameId! : product.name,
      category: {
        id: product.category.id,
        slug: product.category.slug,
        name: categoryIdReady ? product.category.nameId! : product.category.name,
        contentLocale: categoryIdReady ? "id" : "en",
      },
      categoryId: product.categoryId,
      categorySlug: product.category.slug,
      stoneType: product.stoneType,
      origin: product.origin,
      mohsHardness: product.mohsHardness,
      condition: product.condition,
      price: Number(product.price),
      sellInWholesale: product.sellInWholesale,
      ...(includeTranslations ? {
        isBulkMaterial: product.isBulkMaterial,
        sellInEtsy: product.sellInEtsy,
        wholesalePrice: product.wholesalePrice === null ? null : Number(product.wholesalePrice),
        wholesalePiecesPerUnit: product.wholesalePiecesPerUnit,
      } : {}),
      compareAtPrice: product.compareAtPrice === null ? null : Number(product.compareAtPrice),
      currency: product.currency,
      unit: product.unit,
      stockModel: product.stockModel,
      stockQuantity,
      weightGram: product.weightGram,
      weightCarat: product.weightCarat,
      dimensionsMm,
      status: product.status,
      tone: product.tone,
      shippingClass: product.shippingClass,
      shippingProfileId: product.shippingProfileId,
      description: idReady ? product.descriptionId ?? product.description : product.description,
      videoUrl: product.videoUrl,
      featured: product.featured,
      fragile: product.fragile,
      images: product.images.map((image) => ({
        id: image.id,
        url: image.url,
        alt: image.alt,
        focalX: image.focalX,
        focalY: image.focalY,
        sortOrder: image.sortOrder,
      })),
      imageUrls: product.images.map((image) => image.url),
      variants: product.variants.map((variant) => ({
        id: variant.id,
        sku: variant.sku,
        name: variant.name,
        price: Number(variant.price),
        ...(includeTranslations ? {
          wholesalePrice: variant.wholesalePrice === null ? null : Number(variant.wholesalePrice),
          wholesalePiecesPerUnit: variant.wholesalePiecesPerUnit,
        } : {}),
        stockQuantity: variant.stockQuantity,
        ...(includeTranslations ? { workshopStockQuantity: variant.workshopStockQuantity } : {}),
        weightGram: variant.weightGram,
        dimensionsMm: {
          length: variant.lengthMm ?? 0,
          width: variant.widthMm ?? 0,
          height: variant.heightMm ?? 0,
        },
        shippingClass: variant.shippingClass,
      })),
      seo: {
        metaTitle: idReady ? product.metaTitleId : product.metaTitle,
        metaDescription: idReady ? product.metaDescriptionId : product.metaDescription,
      },
      contentLocale: idReady ? "id" : "en",
      ...(includeTranslations ? {
        sellOnWeb: product.sellOnWeb,
        sellInWorkshop: product.sellInWorkshop,
        workshopStockQuantity: product.workshopStockQuantity,
        nameId: product.nameId,
        descriptionId: product.descriptionId,
        metaTitleId: product.metaTitleId,
        metaDescriptionId: product.metaDescriptionId,
        idTranslationStatus: product.idTranslationStatus,
        categoryTranslations: {
          nameId: product.category.nameId,
          descriptionId: product.category.descriptionId,
          metaTitleId: product.category.metaTitleId,
          metaDescriptionId: product.category.metaDescriptionId,
          idTranslationStatus: product.category.idTranslationStatus,
        },
      } : {}),
      inStock,
      publishedAt: product.publishedAt,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private toAdminApiProduct(product: AdminProductWithRelations) {
    return {
      ...this.toApiProduct(product, "en", true),
      etsySync: {
        status: product.etsySyncJob?.status ?? (product.etsyListingMapping ? "Linked" : "Not linked"),
        lastError: product.etsySyncJob?.lastError ?? product.etsyListingMapping?.lastError ?? null,
        listingUrl: product.etsyListingMapping?.listingUrl ?? null,
        remoteState: product.etsyListingMapping?.remoteState ?? null,
        lastSyncedAt: product.etsyListingMapping?.lastSyncedAt ?? null,
      },
    };
  }

  // ------------------------------------------------------------ queries

  private buildWhere(query: ProductQueryDto, publicOnly: boolean, language: StorefrontLanguage = "en"): Prisma.ProductWhereInput {
    const where: Prisma.ProductWhereInput = {};

    if (publicOnly) {
      where.status = "Published";
      where.sellOnWeb = true;
    } else if (query.status) {
      where.status = query.status;
    } else {
      where.status = { not: "Archived" };
    }

    if (query.category) where.category = { slug: query.category, ...(publicOnly ? { isActive: true } : {}) };
    if (query.ids?.length) where.id = { in: query.ids };
    if (query.stoneType) where.stoneType = { equals: query.stoneType, mode: "insensitive" };
    if (query.origin) where.origin = { contains: query.origin, mode: "insensitive" };
    if (query.stockModel) where.stockModel = query.stockModel;
    if (query.condition) where.condition = query.condition;
    if (query.featured !== undefined) where.featured = query.featured;
    if (query.channel === "wholesale") {
      where.sellInWholesale = true;
      where.isBulkMaterial = false;
    }

    if (
      query.minWeightGram !== undefined ||
      query.maxWeightGram !== undefined
    ) {
      where.weightGram = {
        ...(query.minWeightGram !== undefined ? { gte: query.minWeightGram } : {}),
        ...(query.maxWeightGram !== undefined ? { lte: query.maxWeightGram } : {}),
      };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.price = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }

    if (query.inStock) {
      where.OR = [
        { stockModel: "Unique", workshopStockQuantity: 0, variants: { none: {} } },
        { stockModel: "Quantity", stockQuantity: { gt: 0 }, variants: { none: {} } },
        { variants: { some: { stockQuantity: { gt: 0 } } } },
      ];
    }

    if (query.search) {
      const search = query.search.trim();
      where.AND = [
        ...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []),
        {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            ...(language === "id" ? [{ nameId: { contains: search, mode: "insensitive" as const } }] : []),
            { sku: { contains: search, mode: "insensitive" } },
            { stoneType: { contains: search, mode: "insensitive" } },
            { origin: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            ...(language === "id" ? [{ descriptionId: { contains: search, mode: "insensitive" as const } }] : []),
          ],
        },
      ];
    }

    return where;
  }

  async listPublic(query: ProductQueryDto, language: StorefrontLanguage = "en"): Promise<Paginated<ReturnType<ProductsService["toApiProduct"]>>> {
    const where = this.buildWhere(query, true, language);
    const orderBy = sortMap[query.sort ?? "newest"] ?? sortMap.newest;

    const [total, products] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({ where, orderBy, include: productInclude, ...skipTake(query.page, query.pageSize) }),
    ]);

    return paginated(products.map((product) => this.toApiProduct(product, language)), total, query.page, query.pageSize);
  }

  async listAdmin(query: ProductQueryDto) {
    const where = this.buildWhere(query, false);
    const orderBy = sortMap[query.sort ?? "newest"] ?? sortMap.newest;

    const [total, products] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({ where, orderBy, include: adminProductInclude, ...skipTake(query.page, query.pageSize) }),
    ]);

    return paginated(products.map((product) => this.toAdminApiProduct(product)), total, query.page, query.pageSize);
  }

  async exportCatalogPdf(query: CatalogPdfQueryDto) {
    const ids = (query.ids ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean)
      .slice(0, 500);

    if (!ids.length && !query.all) {
      throw new BadRequestException("Select products or choose all filtered products for the catalog");
    }
    const includePrice = query.includePrice !== false;

    if (query.kind === "rough") {
      const materials = await this.prisma.roughMaterial.findMany({
        where: { isPublished: true, isAvailable: true, ...(ids.length && !query.all ? { id: { in: ids } } : {}) },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        take: 500,
      });
      if (!materials.length) throw new BadRequestException("No published, available rough materials matched the catalog selection");
      return this.catalogPdf.rough(materials, includePrice, { minimumKg: ROUGH_MINIMUM_KG, maxTypes: ROUGH_MAX_TYPES });
    }

    const filterQuery: ProductQueryDto = {
      page: 1,
      pageSize: 100,
      search: query.search,
      category: query.category,
      stoneType: query.stoneType,
      origin: query.origin,
      condition: query.condition,
      inStock: true,
      sort: query.sort,
    };
    const wholesale = query.kind === "wholesale";
    const baseWhere = wholesale
      ? this.buildWhere({ ...filterQuery, status: "Published", channel: "wholesale" }, false)
      : this.buildWhere(filterQuery, true);
    const where: Prisma.ProductWhereInput = ids.length && !query.all ? { AND: [baseWhere, { id: { in: ids } }] } : baseWhere;
    const orderBy = sortMap[query.sort ?? "name"] ?? sortMap.name;
    const products = await this.prisma.product.findMany({ where, orderBy, include: productInclude, take: 500 });

    if (!products.length) {
      throw new BadRequestException(`No published in-stock ${wholesale ? "wholesale " : ""}products matched the catalog selection`);
    }

    return wholesale
      ? this.catalogPdf.wholesale(products, includePrice, await readWholesaleMinimums(this.prisma))
      : this.catalogPdf.retail(products, includePrice);
  }

  async getPublicBySlug(slug: string, language: StorefrontLanguage = "en") {
    const product = await this.prisma.product.findFirst({
      where: { slug, sellOnWeb: true, status: { in: ["Published", "Reserved", "Sold"] }, category: { isActive: true } },
      include: productInclude,
    });
    if (!product) throw new NotFoundException("Product not found");
    const conditionOption = await this.prisma.conditionOption.findUnique({
      where: { name: product.condition },
      select: { note: true, noteId: true, idTranslationStatus: true },
    });
    const translatedConditionNote = language === "id" && conditionOption?.idTranslationStatus === "Ready" && Boolean(conditionOption.noteId?.trim());
    return {
      ...this.toApiProduct(product, language),
      conditionNote: translatedConditionNote ? conditionOption?.noteId ?? null : conditionOption?.note ?? null,
      conditionNoteContentLocale: translatedConditionNote ? "id" : "en",
    };
  }

  async getAdminById(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id }, include: adminProductInclude });
    if (!product) throw new NotFoundException("Product not found");
    return this.toAdminApiProduct(product);
  }

  async related(slug: string, limit = 4, language: StorefrontLanguage = "en") {
    const product = await this.prisma.product.findFirst({ where: { slug, sellOnWeb: true }, select: { id: true, categoryId: true } });
    if (!product) return [];
    const products = await this.prisma.product.findMany({
      where: { status: "Published", sellOnWeb: true, categoryId: product.categoryId, id: { not: product.id } },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: productInclude,
    });
    return products.map((item) => this.toApiProduct(item, language));
  }

  async filters() {
    const [origins, stoneTypes] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where: { status: "Published", sellOnWeb: true },
        distinct: ["origin"],
        select: { origin: true },
        orderBy: { origin: "asc" },
      }),
      this.prisma.product.findMany({
        where: { status: "Published", sellOnWeb: true },
        distinct: ["stoneType"],
        select: { stoneType: true },
        orderBy: { stoneType: "asc" },
      }),
    ]);
    return {
      origins: origins.map((item) => item.origin),
      stoneTypes: stoneTypes.map((item) => item.stoneType),
    };
  }

  // ------------------------------------------------------------ mutations

  private async nextSku(categorySlug: string): Promise<string> {
    const prefix = `RV-${categorySlug.replace(/[^a-z]/g, "").slice(0, 3).toUpperCase() || "GEN"}`;
    return this.prisma.$transaction(async (tx) => {
      const sequence = await tx.sequence.upsert({
        where: { key: `sku:${prefix}` },
        create: { key: `sku:${prefix}`, value: 1 },
        update: { value: { increment: 1 } },
      });
      return `${prefix}-${String(sequence.value).padStart(4, "0")}`;
    });
  }

  private normalizeStock<T extends { stockModel?: string; stockQuantity?: number | null }>(data: T): T {
    if (data.stockModel === "Unique") {
      return { ...data, stockQuantity: null };
    }
    if (data.stockModel === "Quantity") {
      return { ...data, stockQuantity: Math.max(0, Number(data.stockQuantity ?? 0)) };
    }
    return data;
  }

  private validateBulkChannels(bulk: boolean, web: boolean, wholesale: boolean, etsy: boolean, workshop: boolean) {
    if (bulk && (web || wholesale || etsy || workshop)) throw new BadRequestException("Bulk rough materials use manual inquiries. Disable Website, Finished Products wholesale, Workshop POS and Etsy; manage public bulk pricing in Rough Materials.");
  }

  async create(dto: CreateProductDto, context: AuditContext) {
    this.validateBulkChannels(dto.isBulkMaterial ?? false, dto.sellOnWeb ?? true, dto.sellInWholesale ?? false, dto.sellInEtsy ?? false, dto.sellInWorkshop ?? true);
    this.validateSalesChannels(dto.sellOnWeb ?? true, dto.sellInWorkshop ?? true, dto.workshopStockQuantity ?? 0, dto.stockModel ?? "Unique", dto.variants ?? [], dto.sellInWholesale ?? false, dto.sellInEtsy ?? false, dto.isBulkMaterial ?? false);
    this.validateWholesaleChannel(dto.sellInWholesale ?? false, dto.wholesalePrice, dto.variants ?? []);
    if (dto.sellInEtsy && (dto.variants?.length ?? 0) > 0) {
      throw new BadRequestException("Etsy variation mapping is not configured yet. Create this product without variants or leave Etsy disabled.");
    }
    if (dto.sellInEtsy) await this.etsy.assertCanEnableChannel();
    const category = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
    if (!category) throw new BadRequestException("Category not found");

    const condition = dto.condition ?? (await this.prisma.conditionOption.findFirst({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { name: true },
    }))?.name;
    if (!condition) throw new BadRequestException("Add an active condition in admin before creating products.");
    await this.assertConditionExists(condition);

    const slug = dto.slug
      ? await uniqueSlug(slugify(dto.slug), (candidate) => this.prisma.product.findUnique({ where: { slug: candidate } }))
      : await uniqueSlug(slugify(dto.name), (candidate) => this.prisma.product.findUnique({ where: { slug: candidate } }));

    const sku = dto.sku?.trim() || (await this.nextSku(category.slug));
    const skuTaken = await this.prisma.product.findUnique({ where: { sku } });
    if (skuTaken) throw new BadRequestException(`SKU "${sku}" is already used`);

    const stockModel = dto.stockModel ?? "Unique";
    const status = dto.status ?? "Draft";

    const product = await this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
      data: {
        name: dto.name,
        slug,
        sku,
        categoryId: dto.categoryId,
        stoneType: dto.stoneType,
        origin: dto.origin,
        mohsHardness: dto.mohsHardness ?? null,
        condition,
        price: new Prisma.Decimal(dto.price),
        compareAtPrice: dto.compareAtPrice === undefined || dto.compareAtPrice === null ? null : new Prisma.Decimal(dto.compareAtPrice),
        currency: dto.currency ?? "USD",
        unit: dto.unit ?? "piece",
        stockModel,
        stockQuantity: stockModel === "Unique" ? null : Math.max(0, dto.stockQuantity ?? 0),
        sellOnWeb: dto.sellOnWeb ?? true,
        sellInWorkshop: dto.sellInWorkshop ?? true,
        sellInWholesale: dto.sellInWholesale ?? false,
        isBulkMaterial: dto.isBulkMaterial ?? false,
        sellInEtsy: dto.sellInEtsy ?? false,
        wholesalePrice: dto.wholesalePrice === undefined || dto.wholesalePrice === null ? null : new Prisma.Decimal(dto.wholesalePrice),
        wholesalePiecesPerUnit: dto.wholesalePiecesPerUnit ?? null,
        workshopStockQuantity: Math.max(0, dto.workshopStockQuantity ?? 0),
        weightGram: dto.weightGram,
        weightCarat: dto.weightCarat ?? null,
        lengthMm: dto.lengthMm ?? null,
        widthMm: dto.widthMm ?? null,
        heightMm: dto.heightMm ?? null,
        status,
        tone: dto.tone ?? category.tone,
        shippingClass: dto.shippingClass ?? "Standard",
        shippingProfileId: dto.shippingProfileId ?? null,
        description: dto.description ?? "",
        nameId: dto.nameId ?? null,
        descriptionId: dto.descriptionId ?? null,
        metaTitleId: dto.metaTitleId ?? null,
        metaDescriptionId: dto.metaDescriptionId ?? null,
        idTranslationStatus: dto.idTranslationStatus ?? "Missing",
        videoUrl: dto.videoUrl ?? null,
        featured: dto.featured ?? false,
        fragile: dto.fragile ?? false,
        metaTitle: dto.metaTitle ?? null,
        metaDescription: dto.metaDescription ?? null,
        publishedAt: status === "Published" ? new Date() : null,
        images: {
          create: (dto.images ?? []).map((image, index) => ({
            url: image.url,
            alt: image.alt ?? dto.name,
            focalX: image.focalX ?? null,
            focalY: image.focalY ?? null,
            sortOrder: image.sortOrder ?? index,
          })),
        },
        variants: {
          create: (dto.variants ?? []).map((variant, index) => ({
            sku: variant.sku,
            name: variant.name,
            price: new Prisma.Decimal(variant.price),
            wholesalePrice: variant.wholesalePrice === undefined || variant.wholesalePrice === null ? null : new Prisma.Decimal(variant.wholesalePrice),
            wholesalePiecesPerUnit: variant.wholesalePiecesPerUnit ?? null,
            stockQuantity: variant.stockQuantity,
            workshopStockQuantity: Math.max(0, variant.workshopStockQuantity ?? 0),
            weightGram: variant.weightGram,
            lengthMm: variant.lengthMm ?? null,
            widthMm: variant.widthMm ?? null,
            heightMm: variant.heightMm ?? null,
            shippingClass: variant.shippingClass ?? "Standard",
            sortOrder: variant.sortOrder ?? index,
          })),
        },
      },
        include: productInclude,
      });
      await this.etsy.enqueueProductSync(product.id, tx);
      return product;
    });

    await this.audit.log({
      adminId: context.adminId,
      action: "product.create",
      entityType: "Product",
      entityId: product.id,
      summary: `Created product "${product.name}" (${product.sku})`,
      metadata: { status: product.status, price: Number(product.price) },
      ip: context.ip,
      userAgent: context.userAgent,
    });

    return this.getAdminById(product.id);
  }

  private validateSalesChannels(
    sellOnWeb: boolean,
    sellInWorkshop: boolean,
    workshopStockQuantity: number,
    stockModel: string,
    variants: Array<{ workshopStockQuantity?: number | null }>,
    sellInWholesale = false,
    sellInEtsy = false,
    manualOnly = false,
  ): void {
    if (!manualOnly && !sellOnWeb && !sellInWorkshop && !sellInWholesale && !sellInEtsy) throw new BadRequestException("Select at least one sales channel");
    if (workshopStockQuantity > 0 || variants.some((variant) => (variant.workshopStockQuantity ?? 0) > 0)) {
      throw new BadRequestException("Inventory is shared across Retail, Wholesale and POS. Workshop stock allocation is no longer supported.");
    }
    if (stockModel === "Unique" && variants.length > 0) {
      throw new BadRequestException("Unique-piece products cannot have variants. Use quantity-based stock for products with variants.");
    }
  }

  private validateWholesaleChannel(
    sellInWholesale: boolean,
    wholesalePrice: number | Prisma.Decimal | null | undefined,
    variants: Array<{ name: string; wholesalePrice?: number | Prisma.Decimal | null }>,
  ): void {
    if (!sellInWholesale) return;
    if (!variants.length && (wholesalePrice === undefined || wholesalePrice === null)) {
      throw new BadRequestException("Set a wholesale price before enabling Wholesale for this product");
    }
    const missingVariant = variants.find((variant) => variant.wholesalePrice == null && wholesalePrice == null);
    if (missingVariant) {
      throw new BadRequestException(`Set a wholesale price for variant "${missingVariant.name}" or the product before enabling Wholesale`);
    }
  }

  // Variant SKUs are globally unique, so every write is scoped to this product
  // and checked explicitly — an upsert by SKU could otherwise mutate a variant
  // that belongs to a different product.
  private async syncVariants(tx: Prisma.TransactionClient, productId: string, variants: ProductVariantDto[]): Promise<void> {
    const keepIds = variants.map((variant) => variant.id).filter((value): value is string => Boolean(value));
    await tx.productVariant.deleteMany({
      where: { productId, ...(keepIds.length ? { id: { notIn: keepIds } } : {}) },
    });

    for (const [index, variant] of variants.entries()) {
      const payload = {
        name: variant.name,
        price: new Prisma.Decimal(variant.price),
        wholesalePrice: variant.wholesalePrice === undefined || variant.wholesalePrice === null ? null : new Prisma.Decimal(variant.wholesalePrice),
        wholesalePiecesPerUnit: variant.wholesalePiecesPerUnit ?? null,
        stockQuantity: variant.stockQuantity,
        workshopStockQuantity: Math.max(0, variant.workshopStockQuantity ?? 0),
        weightGram: variant.weightGram,
        lengthMm: variant.lengthMm ?? null,
        widthMm: variant.widthMm ?? null,
        heightMm: variant.heightMm ?? null,
        shippingClass: variant.shippingClass ?? "Standard",
        sortOrder: variant.sortOrder ?? index,
      };

      if (variant.id) {
        const owned = await tx.productVariant.findFirst({ where: { id: variant.id, productId } });
        if (!owned) throw new BadRequestException(`Variant "${variant.name}" was not found on this product`);

        const skuTaken = await tx.productVariant.findFirst({ where: { sku: variant.sku, id: { not: variant.id } } });
        if (skuTaken) throw new BadRequestException(`Variant SKU "${variant.sku}" is already used by another product`);

        await tx.productVariant.update({ where: { id: variant.id }, data: { ...payload, sku: variant.sku } });
      } else {
        const skuTaken = await tx.productVariant.findFirst({ where: { sku: variant.sku } });
        if (skuTaken) throw new BadRequestException(`Variant SKU "${variant.sku}" is already used by another product`);

        await tx.productVariant.create({ data: { productId, sku: variant.sku, ...payload } });
      }
    }
  }

  async update(id: string, dto: UpdateProductDto, context: AuditContext) {
    const existing = await this.prisma.product.findUnique({ where: { id }, include: productInclude });
    if (!existing) throw new NotFoundException("Product not found");

    if (dto.condition !== undefined) await this.assertConditionExists(dto.condition);

    if (dto.categoryId && dto.categoryId !== existing.categoryId) {
      const category = await this.prisma.category.findUnique({ where: { id: dto.categoryId } });
      if (!category) throw new BadRequestException("Category not found");
    }

    const slug = dto.slug && slugify(dto.slug) !== existing.slug
      ? await uniqueSlug(slugify(dto.slug), (candidate) => this.prisma.product.findUnique({ where: { slug: candidate } }))
      : undefined;

    if (dto.sku && dto.sku !== existing.sku) {
      const taken = await this.prisma.product.findUnique({ where: { sku: dto.sku } });
      if (taken) throw new BadRequestException(`SKU "${dto.sku}" is already used`);
    }

    const nextStatus = dto.status ?? existing.status;
    const nextSellOnWeb = dto.sellOnWeb ?? existing.sellOnWeb;
    const nextSellInWorkshop = dto.sellInWorkshop ?? existing.sellInWorkshop;
    const nextSellInEtsy = dto.sellInEtsy ?? existing.sellInEtsy;
    const nextWorkshopStock = dto.workshopStockQuantity ?? existing.workshopStockQuantity;
    const nextStockModel = dto.stockModel ?? existing.stockModel;
    this.validateBulkChannels(dto.isBulkMaterial ?? existing.isBulkMaterial, nextSellOnWeb, dto.sellInWholesale ?? existing.sellInWholesale, nextSellInEtsy, nextSellInWorkshop);
    this.validateSalesChannels(
      nextSellOnWeb,
      nextSellInWorkshop,
      nextWorkshopStock,
      nextStockModel,
      dto.variants ?? existing.variants,
      dto.sellInWholesale ?? existing.sellInWholesale,
      nextSellInEtsy,
      dto.isBulkMaterial ?? existing.isBulkMaterial,
    );
    if (nextSellInEtsy && (dto.variants ?? existing.variants).length > 0) {
      throw new BadRequestException("Etsy variation mapping is not configured yet. Disable Etsy before adding or editing product variants.");
    }
    if (nextSellInEtsy && !existing.sellInEtsy) await this.etsy.assertCanEnableChannel();
    this.validateWholesaleChannel(
      dto.sellInWholesale ?? existing.sellInWholesale,
      dto.wholesalePrice !== undefined ? dto.wholesalePrice : existing.wholesalePrice === null ? null : Number(existing.wholesalePrice),
      dto.variants ?? existing.variants,
    );
    const priceChanged = dto.price !== undefined && Number(existing.price) !== Number(dto.price);
    const stockChanged = dto.stockQuantity !== undefined && existing.stockQuantity !== dto.stockQuantity;

    const product = await this.prisma.$transaction(async (tx) => {
      if (dto.images) {
        await tx.productImage.deleteMany({ where: { productId: id } });
      }
      if (dto.variants) {
        await this.syncVariants(tx, id, dto.variants);
      }

      const product = await tx.product.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(slug ? { slug } : {}),
          ...(dto.sku !== undefined ? { sku: dto.sku } : {}),
          ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
          ...(dto.stoneType !== undefined ? { stoneType: dto.stoneType } : {}),
          ...(dto.origin !== undefined ? { origin: dto.origin } : {}),
          ...(dto.mohsHardness !== undefined ? { mohsHardness: dto.mohsHardness } : {}),
          ...(dto.condition !== undefined ? { condition: dto.condition } : {}),
          ...(dto.price !== undefined ? { price: new Prisma.Decimal(dto.price) } : {}),
          ...(dto.compareAtPrice !== undefined
            ? { compareAtPrice: dto.compareAtPrice === null ? null : new Prisma.Decimal(dto.compareAtPrice) }
            : {}),
          ...(dto.currency !== undefined ? { currency: dto.currency } : {}),
          ...(dto.unit !== undefined ? { unit: dto.unit } : {}),
          ...(dto.stockModel !== undefined ? { stockModel: dto.stockModel } : {}),
          ...(dto.stockModel === "Unique" ? { stockQuantity: null } : dto.stockQuantity !== undefined ? { stockQuantity: Math.max(0, dto.stockQuantity ?? 0) } : {}),
          ...(dto.sellOnWeb !== undefined ? { sellOnWeb: dto.sellOnWeb } : {}),
          ...(dto.sellInWorkshop !== undefined ? { sellInWorkshop: dto.sellInWorkshop } : {}),
          ...(dto.sellInWholesale !== undefined ? { sellInWholesale: dto.sellInWholesale } : {}),
          ...(dto.isBulkMaterial !== undefined ? { isBulkMaterial: dto.isBulkMaterial } : {}),
          ...(dto.sellInEtsy !== undefined ? { sellInEtsy: dto.sellInEtsy } : {}),
          ...(dto.wholesalePrice !== undefined ? { wholesalePrice: dto.wholesalePrice === null ? null : new Prisma.Decimal(dto.wholesalePrice) } : {}),
          ...(dto.wholesalePiecesPerUnit !== undefined ? { wholesalePiecesPerUnit: dto.wholesalePiecesPerUnit } : {}),
          ...(dto.workshopStockQuantity !== undefined ? { workshopStockQuantity: Math.max(0, dto.workshopStockQuantity) } : {}),
          ...(dto.weightGram !== undefined ? { weightGram: dto.weightGram } : {}),
          ...(dto.weightCarat !== undefined ? { weightCarat: dto.weightCarat } : {}),
          ...(dto.lengthMm !== undefined ? { lengthMm: dto.lengthMm } : {}),
          ...(dto.widthMm !== undefined ? { widthMm: dto.widthMm } : {}),
          ...(dto.heightMm !== undefined ? { heightMm: dto.heightMm } : {}),
          ...(dto.status !== undefined ? { status: dto.status } : {}),
          ...(dto.status !== undefined && dto.status === "Published" && !existing.publishedAt ? { publishedAt: new Date() } : {}),
          ...(dto.tone !== undefined ? { tone: dto.tone } : {}),
          ...(dto.shippingClass !== undefined ? { shippingClass: dto.shippingClass } : {}),
          ...(dto.shippingProfileId !== undefined ? { shippingProfileId: dto.shippingProfileId } : {}),
          ...(dto.description !== undefined ? { description: dto.description } : {}),
          ...(dto.videoUrl !== undefined ? { videoUrl: dto.videoUrl } : {}),
          ...(dto.featured !== undefined ? { featured: dto.featured } : {}),
          ...(dto.fragile !== undefined ? { fragile: dto.fragile } : {}),
          ...(dto.metaTitle !== undefined ? { metaTitle: dto.metaTitle } : {}),
          ...(dto.metaDescription !== undefined ? { metaDescription: dto.metaDescription } : {}),
          ...(dto.nameId !== undefined ? { nameId: dto.nameId } : {}),
          ...(dto.descriptionId !== undefined ? { descriptionId: dto.descriptionId } : {}),
          ...(dto.metaTitleId !== undefined ? { metaTitleId: dto.metaTitleId } : {}),
          ...(dto.metaDescriptionId !== undefined ? { metaDescriptionId: dto.metaDescriptionId } : {}),
          ...(dto.idTranslationStatus !== undefined ? { idTranslationStatus: dto.idTranslationStatus } : {}),
          ...(dto.images
            ? {
                images: {
                  create: dto.images.map((image, index) => ({
                    url: image.url,
                    alt: image.alt ?? dto.name ?? existing.name,
                    focalX: image.focalX ?? null,
                    focalY: image.focalY ?? null,
                    sortOrder: image.sortOrder ?? index,
                  })),
                },
              }
            : {}),
        },
        include: productInclude,
      });
      await this.etsy.enqueueProductSync(product.id, tx);
      return product;
    });

    if (priceChanged) {
      await this.prisma.productPriceHistory.create({
        data: {
          productId: id,
          field: "price",
          oldValue: String(Number(existing.price)),
          newValue: String(dto.price),
          adminId: context.adminId ?? null,
        },
      });
    }
    if (stockChanged) {
      await this.prisma.productPriceHistory.create({
        data: {
          productId: id,
          field: "stockQuantity",
          oldValue: String(existing.stockQuantity ?? 0),
          newValue: String(dto.stockQuantity ?? 0),
          adminId: context.adminId ?? null,
        },
      });
    }

    if (nextStatus === "Sold" && existing.status !== "Sold") {
      await this.prisma.notification.create({
        data: {
          type: "Stock",
          title: `${product.name} marked as sold`,
          body: `Product ${product.sku} is now sold and hidden from the public catalog.`,
          href: `/admin/products/${product.id}`,
          entityType: "Product",
          entityId: product.id,
        },
      });
    }

    await this.audit.log({
      adminId: context.adminId,
      action: "product.update",
      entityType: "Product",
      entityId: product.id,
      summary: `Updated product "${product.name}" (${product.sku})`,
      metadata: dto,
      ip: context.ip,
      userAgent: context.userAgent,
    });

    return this.getAdminById(product.id);
  }

  async bulk(dto: BulkProductActionDto, context: AuditContext) {
    if (!dto.ids.length) throw new BadRequestException("No products selected");

    const where = { id: { in: dto.ids } };
    let affected = 0;

    switch (dto.action) {
      case "Publish": {
        const result = await this.prisma.$transaction(async (tx) => {
          const result = await tx.product.updateMany({ where, data: { status: "Published", publishedAt: new Date() } });
          const products = await tx.product.findMany({ where, select: { id: true } });
          await this.etsy.enqueueProductsSync(products.map((product) => product.id), tx);
          return result;
        });
        affected = result.count;
        break;
      }
      case "Unpublish": {
        const result = await this.prisma.$transaction(async (tx) => {
          const result = await tx.product.updateMany({ where, data: { status: "Draft" } });
          const products = await tx.product.findMany({ where, select: { id: true } });
          await this.etsy.enqueueProductsSync(products.map((product) => product.id), tx);
          return result;
        });
        affected = result.count;
        break;
      }
      case "Archive": {
        const result = await this.prisma.$transaction(async (tx) => {
          const result = await tx.product.updateMany({ where, data: { status: "Archived" } });
          const products = await tx.product.findMany({ where, select: { id: true } });
          await this.etsy.enqueueProductsSync(products.map((product) => product.id), tx);
          return result;
        });
        affected = result.count;
        break;
      }
      case "Restore": {
        const result = await this.prisma.$transaction(async (tx) => {
          const result = await tx.product.updateMany({ where, data: { status: "Draft" } });
          const products = await tx.product.findMany({ where, select: { id: true } });
          await this.etsy.enqueueProductsSync(products.map((product) => product.id), tx);
          return result;
        });
        affected = result.count;
        break;
      }
      case "Delete": {
        const linkedListings = await this.prisma.etsyListingMapping.findMany({
          where: { productId: { in: dto.ids } },
          select: { productId: true },
        });
        if (linkedListings.length) {
          throw new BadRequestException("Products with Etsy listings cannot be permanently deleted. Archive them to deactivate their Etsy listings first.");
        }
        const result = await this.prisma.product.deleteMany({ where });
        affected = result.count;
        break;
      }
    }

    await this.audit.log({
      adminId: context.adminId,
      action: `product.bulk_${dto.action.toLowerCase()}`,
      entityType: "Product",
      summary: `Bulk ${dto.action} applied to ${affected} product(s)`,
      metadata: { ids: dto.ids },
      ip: context.ip,
      userAgent: context.userAgent,
    });

    return { affected };
  }

  async duplicate(id: string, context: AuditContext) {
    const source = await this.prisma.product.findUnique({ where: { id }, include: productInclude });
    if (!source) throw new NotFoundException("Product not found");

    const slug = await uniqueSlug(slugify(`${source.name} copy`), (candidate) => this.prisma.product.findUnique({ where: { slug: candidate } }));
    const sku = await this.nextSku(source.category.slug);

    const copy = await this.prisma.$transaction(async (tx) => {
      const copy = await tx.product.create({
      data: {
        name: `${source.name} (Copy)`,
        slug,
        sku,
        categoryId: source.categoryId,
        stoneType: source.stoneType,
        origin: source.origin,
        mohsHardness: source.mohsHardness,
        condition: source.condition,
        price: source.price,
        compareAtPrice: source.compareAtPrice,
        currency: source.currency,
        unit: source.unit,
        stockModel: source.stockModel,
        stockQuantity: source.stockQuantity,
        sellOnWeb: source.sellOnWeb,
        sellInWorkshop: source.sellInWorkshop,
        sellInWholesale: false,
        isBulkMaterial: source.isBulkMaterial,
        sellInEtsy: false,
        workshopStockQuantity: 0,
        weightGram: source.weightGram,
        weightCarat: source.weightCarat,
        lengthMm: source.lengthMm,
        widthMm: source.widthMm,
        heightMm: source.heightMm,
        status: "Draft",
        tone: source.tone,
        shippingClass: source.shippingClass,
        shippingProfileId: source.shippingProfileId,
        description: source.description,
        videoUrl: source.videoUrl,
        featured: false,
        fragile: source.fragile,
        metaTitle: source.metaTitle,
        metaDescription: source.metaDescription,
        nameId: source.nameId,
        descriptionId: source.descriptionId,
        metaTitleId: source.metaTitleId,
        metaDescriptionId: source.metaDescriptionId,
        idTranslationStatus: source.idTranslationStatus,
        images: { create: source.images.map((image, index) => ({ url: image.url, alt: image.alt, focalX: image.focalX, focalY: image.focalY, sortOrder: index })) },
      },
        include: productInclude,
      });
      await this.etsy.enqueueProductSync(copy.id, tx);
      return copy;
    });

    await this.audit.log({
      adminId: context.adminId,
      action: "product.duplicate",
      entityType: "Product",
      entityId: copy.id,
      summary: `Duplicated product "${source.name}" as "${copy.name}"`,
      ip: context.ip,
      userAgent: context.userAgent,
    });

    return this.getAdminById(copy.id);
  }

  async priceHistory(id: string) {
    return this.prisma.productPriceHistory.findMany({ where: { productId: id }, orderBy: { createdAt: "desc" }, take: 100 });
  }

  // ------------------------------------------------------------ csv

  private readonly csvColumns = [
    "name",
    "slug",
    "sku",
    "categorySlug",
    "stoneType",
    "origin",
    "price",
    "currency",
    "unit",
    "stockModel",
    "stockQuantity",
    "weightGram",
    "weightCarat",
    "lengthMm",
    "widthMm",
    "heightMm",
    "condition",
    "status",
    "tone",
    "featured",
    "fragile",
    "description",
  ] as const;

  async exportCsv(query: ProductQueryDto): Promise<string> {
    const where = this.buildWhere(query, false);
    const products = await this.prisma.product.findMany({ where, orderBy: { createdAt: "desc" }, include: productInclude, take: 5000 });

    const escape = (value: unknown) => {
      const text = value === null || value === undefined ? "" : String(value);
      return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    };

    const rows = products.map((product) =>
      [
        product.name,
        product.slug,
        product.sku,
        product.category.slug,
        product.stoneType,
        product.origin,
        Number(product.price),
        product.currency,
        product.unit,
        product.stockModel,
        product.stockModel === "Unique" ? 1 : (product.stockQuantity ?? 0),
        product.weightGram,
        product.weightCarat ?? "",
        product.lengthMm ?? "",
        product.widthMm ?? "",
        product.heightMm ?? "",
        product.condition,
        product.status,
        product.tone,
        product.featured,
        product.fragile,
        product.description,
      ]
        .map(escape)
        .join(","),
    );

    return [this.csvColumns.join(","), ...rows].join("\n");
  }

  async importCsv(csv: string, context: AuditContext) {
    const lines = csv
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length < 2) throw new BadRequestException("CSV must contain a header row and at least one product");

    const parseLine = (line: string): string[] => {
      const values: string[] = [];
      let current = "";
      let inQuotes = false;
      for (let index = 0; index < line.length; index += 1) {
        const char = line[index];
        if (inQuotes) {
          if (char === '"' && line[index + 1] === '"') {
            current += '"';
            index += 1;
          } else if (char === '"') {
            inQuotes = false;
          } else {
            current += char;
          }
        } else if (char === '"') {
          inQuotes = true;
        } else if (char === ",") {
          values.push(current);
          current = "";
        } else {
          current += char;
        }
      }
      values.push(current);
      return values;
    };

    const header = parseLine(lines[0]).map((column) => column.trim());
    const categories = await this.prisma.category.findMany();
    const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));
    const conditions = await this.prisma.conditionOption.findMany({ select: { name: true } });
    const conditionNames = new Set(conditions.map((condition) => condition.name));

    const results = { created: 0, categoriesCreated: 0, skipped: 0, errors: [] as string[] };

    const titleFromSlug = (slug: string) =>
      slug
        .split("-")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    for (const line of lines.slice(1)) {
      const values = parseLine(line);
      const record: Record<string, string> = {};
      header.forEach((column, index) => {
        record[column] = values[index]?.trim() ?? "";
      });

      const slug = slugify(record.categorySlug || "uncategorised");
      let category = categoryBySlug.get(slug);
      if (!category) {
        category = await this.prisma.category.create({
          data: {
            slug,
            name: titleFromSlug(slug),
            description: "Imported from CSV",
            sortOrder: categoryBySlug.size,
          },
        });
        categoryBySlug.set(slug, category);
        results.categoriesCreated += 1;
      }
      if (!record.name || !record.price) {
        results.skipped += 1;
        results.errors.push(`Row "${record.name || "(no name)"}": name and price are required`);
        continue;
      }

      try {
        const slug = await uniqueSlug(slugify(record.slug || record.name), (candidate) => this.prisma.product.findUnique({ where: { slug: candidate } }));
        const sku = record.sku && !(await this.prisma.product.findUnique({ where: { sku: record.sku } })) ? record.sku : await this.nextSku(category.slug);
        const stockModel = record.stockModel === "Quantity" ? "Quantity" : "Unique";
        const status: ProductStatus = (Object.values(ProductStatus) as string[]).includes(record.status)
          ? (record.status as ProductStatus)
          : ProductStatus.Draft;

        await this.prisma.$transaction(async (tx) => {
          const imported = await tx.product.create({
          data: {
            name: record.name,
            slug,
            sku,
            categoryId: category.id,
            stoneType: record.stoneType || "Unknown",
            origin: record.origin || "Indonesia",
            price: new Prisma.Decimal(Number(record.price) || 0),
            currency: record.currency || "USD",
            unit: (["piece", "pair", "gram", "carat", "strand", "bag"].includes(record.unit) ? record.unit : "piece") as "piece",
            stockModel,
            stockQuantity: stockModel === "Unique" ? null : Math.max(0, Number(record.stockQuantity) || 0),
            weightGram: Number(record.weightGram) || 0,
            weightCarat: record.weightCarat ? Number(record.weightCarat) : null,
            lengthMm: record.lengthMm ? Number(record.lengthMm) : null,
            widthMm: record.widthMm ? Number(record.widthMm) : null,
            heightMm: record.heightMm ? Number(record.heightMm) : null,
            condition: conditionNames.has(record.condition) ? record.condition : (conditionNames.has("Natural") ? "Natural" : (conditions[0]?.name ?? "Natural")),
            status,
            tone: category.tone,
            description: record.description ?? "",
            featured: record.featured === "true",
            fragile: record.fragile === "true",
            publishedAt: status === "Published" ? new Date() : null,
            },
          });
          await this.etsy.enqueueProductSync(imported.id, tx);
        });
        results.created += 1;
      } catch (error) {
        results.skipped += 1;
        results.errors.push(`Row "${record.name}": ${(error as Error).message}`);
      }
    }

    await this.audit.log({
      adminId: context.adminId,
      action: "product.import_csv",
      entityType: "Product",
      summary: `Imported ${results.created} product(s) from CSV (${results.categoriesCreated} new categories, ${results.skipped} skipped)`,
      metadata: results,
      ip: context.ip,
      userAgent: context.userAgent,
    });

    return results;
  }
}
