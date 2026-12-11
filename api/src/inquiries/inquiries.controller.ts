import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import { FilesInterceptor } from "@nestjs/platform-express";
import { Throttle } from "@nestjs/throttler";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { createReadStream } from "node:fs";
import type { Response } from "express";
import { Public } from "../common/decorators/public.decorator";
import type { AuthenticatedRequest } from "../common/types/authenticated-request";
import { auditContextFrom } from "../common/utils/audit-context";
import { CreateMaterialInquiryDto, MaterialInquiryQueryDto, ReplyMaterialInquiryDto, UpdateMaterialInquiryDto } from "./inquiries.dto";
import { InquiriesService } from "./inquiries.service";
import { INQUIRY_FILE_LIMIT, INQUIRY_FILE_MAX_BYTES, INQUIRY_FILE_MIME_TYPES } from "./inquiries.validation";

@Controller("material-inquiries")
export class MaterialInquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  @UseInterceptors(FilesInterceptor("media", INQUIRY_FILE_LIMIT, {
    limits: { fileSize: INQUIRY_FILE_MAX_BYTES, files: INQUIRY_FILE_LIMIT, fields: 2, fieldSize: 100 * 1024, parts: INQUIRY_FILE_LIMIT + 2 },
    fileFilter: (_request, file, callback) => {
      if (!INQUIRY_FILE_MIME_TYPES.includes(file.mimetype as (typeof INQUIRY_FILE_MIME_TYPES)[number])) {
        callback(new BadRequestException("Use JPEG, PNG, WebP, AVIF or PDF attachments"), false);
        return;
      }
      callback(null, true);
    },
  }))
  async create(
    @Body() body: unknown,
    @UploadedFiles() files: Array<{ originalname: string; mimetype: string; size: number; buffer: Buffer }>,
  ) {
    const rawPayload = body && typeof body === "object" && "payload" in body ? (body as { payload: unknown }).payload : body;
    let payload: unknown = rawPayload;
    if (typeof rawPayload === "string") {
      if (rawPayload.length > 100_000) throw new BadRequestException("The request details are too large");
      try { payload = JSON.parse(rawPayload); } catch { throw new BadRequestException("The request details are not valid JSON"); }
    }
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new BadRequestException("The request details are missing");

    const dto = plainToInstance(CreateMaterialInquiryDto, payload, { enableImplicitConversion: true });
    const errors = await validate(dto, { whitelist: true, forbidNonWhitelisted: true });
    if (errors.length) {
      const messages: string[] = [];
      const collect = (items: typeof errors) => items.forEach((error) => {
        messages.push(...Object.values(error.constraints ?? {}));
        collect(error.children ?? []);
      });
      collect(errors);
      throw new BadRequestException(messages.length ? messages : "Please review the request details");
    }

    return this.inquiries.create(dto, files ?? []);
  }
}

@Controller("admin/material-inquiries")
export class AdminMaterialInquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Get()
  list(@Query() query: MaterialInquiryQueryDto) {
    return this.inquiries.listAdmin(query);
  }

  @Get(":id")
  detail(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    return this.inquiries.getAdminById(id, auditContextFrom(request));
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateMaterialInquiryDto, @Req() request: AuthenticatedRequest) {
    return this.inquiries.update(id, dto, auditContextFrom(request));
  }

  @Post(":id/reply")
  reply(@Param("id") id: string, @Body() dto: ReplyMaterialInquiryDto, @Req() request: AuthenticatedRequest) {
    return this.inquiries.reply(id, dto.message, auditContextFrom(request));
  }

  @Get(":id/media/:mediaId")
  async media(@Param("id") id: string, @Param("mediaId") mediaId: string, @Res() response: Response) {
    const media = await this.inquiries.getMedia(id, mediaId);
    const filename = media.originalName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "material-inquiry-attachment";
    response.setHeader("Content-Type", media.mimeType);
    response.setHeader("Content-Length", String(media.size));
    response.setHeader("Content-Disposition", `inline; filename="${filename}"`);
    response.setHeader("Cache-Control", "private, no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Content-Security-Policy", "default-src 'none'; sandbox");
    createReadStream(media.path).on("error", () => response.destroy()).pipe(response);
  }
}
