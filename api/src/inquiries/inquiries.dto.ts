import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  Equals,
} from "class-validator";
import {
  MaterialInquiryLine,
  MaterialInquiryQuantity,
  MaterialInquiryRequestType,
  MaterialInquiryStatus,
  MaterialInquiryTargetDate,
} from "../../generated/prisma";
import { PaginationQueryDto } from "../common/dto/pagination.dto";

export class CreateMaterialInquiryDto {
  @IsOptional()
  @IsUUID("4")
  submissionKey?: string;

  @IsEnum(MaterialInquiryLine)
  line: MaterialInquiryLine;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @IsEmail()
  @MaxLength(200)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  company?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  country: string;

  @IsEnum(MaterialInquiryRequestType)
  requestType: MaterialInquiryRequestType;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  formatSize?: string;

  @IsOptional()
  @IsEnum(MaterialInquiryQuantity)
  quantity?: MaterialInquiryQuantity;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  materialPreference?: string[];

  @IsOptional()
  @IsEnum(MaterialInquiryTargetDate)
  targetDate?: MaterialInquiryTargetDate;

  @IsOptional()
  @IsIn(["USD", "IDR"])
  currency?: string;

  @IsString()
  @MinLength(10)
  @MaxLength(8000)
  message: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  shippingAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  sourcePath?: string;

  @IsBoolean()
  @Equals(true, { message: "Confirm that we may use these details to answer your request" })
  consent: boolean;

  // Honeypot: real visitors leave this hidden field empty.
  @IsOptional()
  @IsString()
  @MaxLength(200)
  websiteTrap?: string;
}

export class MaterialInquiryQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(MaterialInquiryStatus)
  status?: MaterialInquiryStatus;

  @IsOptional()
  @IsEnum(MaterialInquiryLine)
  line?: MaterialInquiryLine;

  @IsOptional()
  @IsEnum(MaterialInquiryRequestType)
  requestType?: MaterialInquiryRequestType;
}

export class ReplyMaterialInquiryDto {
  @IsString()
  @MinLength(2)
  @MaxLength(4000)
  message: string;
}

export class UpdateMaterialInquiryDto {
  @IsOptional()
  @IsEnum(MaterialInquiryStatus)
  status?: MaterialInquiryStatus;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  adminNotes?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(100000000)
  quoteAmount?: number | null;

  @IsOptional()
  @IsIn(["USD", "IDR"])
  quoteCurrency?: string | null;
}
