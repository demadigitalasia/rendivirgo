import { Transform, Type } from "class-transformer";
import { PartialType } from "@nestjs/mapped-types";
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator";
import { ProductStatus, ProductTone, ProductUnit, ShippingClass, StockModel, TranslationStatus } from "../../../generated/prisma";

export class ProductImageDto {
  @IsString()
  @MaxLength(1000)
  url: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  alt?: string;

  @IsOptional()
  @IsNumber()
  focalX?: number;

  @IsOptional()
  @IsNumber()
  focalY?: number;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class ProductVariantDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  sku: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  wholesalePrice?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  wholesalePiecesPerUnit?: number | null;

  @IsInt()
  @Min(0)
  stockQuantity: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  workshopStockQuantity?: number;

  @IsInt()
  @Min(0)
  weightGram: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  lengthMm?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  widthMm?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  heightMm?: number;

  @IsOptional()
  @IsEnum(ShippingClass)
  shippingClass?: ShippingClass;

  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class CreateProductDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(220)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  sku?: string;

  @IsString()
  categoryId: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  stoneType: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  origin: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  mohsHardness?: number;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  condition?: string;

  @IsNumber()
  @Min(0)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  compareAtPrice?: number | null;

  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim().toUpperCase() : value))
  @IsIn(["USD"], { message: "Only USD product prices are supported for checkout" })
  @IsString()
  currency?: string;

  @IsOptional()
  @IsEnum(ProductUnit)
  unit?: ProductUnit;

  @IsOptional()
  @IsEnum(StockModel)
  stockModel?: StockModel;

  @IsOptional()
  @IsInt()
  @Min(0)
  stockQuantity?: number | null;

  @IsOptional()
  @IsBoolean()
  sellOnWeb?: boolean;

  @IsOptional()
  @IsBoolean()
  sellInWorkshop?: boolean;

  @IsOptional()
  @IsBoolean()
  sellInWholesale?: boolean;

  @IsOptional()
  @IsBoolean()
  isBulkMaterial?: boolean;

  @IsOptional()
  @IsBoolean()
  sellInEtsy?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  wholesalePrice?: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  wholesalePiecesPerUnit?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  workshopStockQuantity?: number;

  @IsInt()
  @Min(0)
  weightGram: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  weightCarat?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  lengthMm?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  widthMm?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  heightMm?: number | null;

  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @IsOptional()
  @IsEnum(ProductTone)
  tone?: ProductTone;

  @IsOptional()
  @IsEnum(ShippingClass)
  shippingClass?: ShippingClass;

  @IsOptional()
  @IsString()
  shippingProfileId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  description?: string;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsBoolean()
  fragile?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  metaTitle?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  metaDescription?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nameId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(8000)
  descriptionId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  metaTitleId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  metaDescriptionId?: string | null;

  @IsOptional()
  @IsEnum(TranslationStatus)
  idTranslationStatus?: TranslationStatus;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  videoUrl?: string | null;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductImageDto)
  images?: ProductImageDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  variants?: ProductVariantDto[];
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}

export class BulkProductActionDto {
  @IsArray()
  @IsString({ each: true })
  ids: string[];

  @IsIn(["Publish", "Unpublish", "Archive", "Restore", "Delete"])
  action: "Publish" | "Unpublish" | "Archive" | "Restore" | "Delete";
}

export class ProductQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 12;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  stoneType?: string;

  @IsOptional()
  @IsString()
  origin?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value !== "string") return value;
    return value
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean)
      .slice(0, 100);
  })
  @IsArray()
  @IsString({ each: true })
  ids?: string[];

  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;

  @IsOptional()
  @IsEnum(StockModel)
  stockModel?: StockModel;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  condition?: string;

  @IsOptional()
  @Transform(({ value }) => (value === "true" ? true : value === "false" ? false : value))
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @Transform(({ value }) => (value === "true" ? true : value === "false" ? false : value))
  @IsBoolean()
  inStock?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minWeightGram?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxWeightGram?: number;

  @IsOptional()
  @IsEnum(["featured", "newest", "oldest", "price-asc", "price-desc", "name", "weight-desc"])
  sort?: "featured" | "newest" | "oldest" | "price-asc" | "price-desc" | "name" | "weight-desc";

  /** Admin lists only: limit to one sales channel. */
  @IsOptional()
  @IsEnum(["wholesale"])
  channel?: "wholesale";
}

export class CatalogPdfQueryDto {
  @IsOptional()
  @IsEnum(["retail", "wholesale", "rough"])
  kind: "retail" | "wholesale" | "rough" = "retail";

  @IsOptional()
  @IsString()
  ids?: string;

  @IsOptional()
  @Transform(({ value }) => (value === "true" ? true : value === "false" ? false : value))
  @IsBoolean()
  all?: boolean;

  @IsOptional()
  @Transform(({ value }) => (value === "true" ? true : value === "false" ? false : value))
  @IsBoolean()
  includePrice: boolean = true;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  stoneType?: string;

  @IsOptional()
  @IsString()
  origin?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  condition?: string;

  @IsOptional()
  @IsEnum(["newest", "oldest", "price-asc", "price-desc", "name", "weight-desc"])
  sort?: "newest" | "oldest" | "price-asc" | "price-desc" | "name" | "weight-desc";
}

export class GenerateProductCopyDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1200)
  shortDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  stoneType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  origin?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  condition?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  unit?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  weightCarat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  weightGram?: number;
}
