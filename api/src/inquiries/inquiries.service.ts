import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { randomBytes } from "node:crypto";
import type { Prisma } from "../../generated/prisma";
import { AuditService } from "../audit/audit.service";
import { paginated, skipTake } from "../common/dto/pagination.dto";
import type { AuditContext } from "../common/types/audit-context";
import { EmailService } from "../email/email.service";
import { renderMaterialInquiryAdminEmail, renderMaterialInquiryCustomerEmail, renderMaterialInquiryReplyEmail } from "../email/email.templates";
import { PrismaService } from "../prisma/prisma.service";
import { SettingsService } from "../settings/settings.service";
import {
  CreateMaterialInquiryDto,
  MaterialInquiryQueryDto,
  UpdateMaterialInquiryDto,
} from "./inquiries.dto";
import {
  INQUIRY_FILE_LIMIT,
  INQUIRY_FILE_MAX_BYTES,
  detectInquiryFile,
  materialInquiryReference,
} from "./inquiries.validation";

type IncomingFile = { originalname: string; mimetype: string; size: number; buffer: Buffer };
type StagedFile = { storagePath: string; absolutePath: string; originalName: string; mimeType: string; size: number };

const lineLabels: Record<string, string> = {
  DialPrecision: "Dial & Precision",
  Architectural: "Architectural & Interior",
  Wholesale: "Wholesale",
  Other: "Other",
};

const requestLabels: Record<string, string> = {
  SampleKit: "Sample kit",
  Quotation: "Quotation",
  Question: "Question",
};

const quantityLabels: Record<string, string> = {
  Range1to10: "1–10",
  Range10to50: "10–50",
  Range50to250: "50–250",
  Range250plus: "250+",
};

const targetDateLabels: Record<string, string> = {
  ASAP: "As soon as possible",
  OneToThreeMonths: "1–3 months",
  ThreeToSixMonths: "3–6 months",
  Unknown: "Needs advice",
};

const adminDetail = {
  media: {
    select: { id: true, originalName: true, mimeType: true, size: true, createdAt: true },
    orderBy: { createdAt: "asc" as const },
  },
};

@Injectable()
export class InquiriesService {
  private readonly logger = new Logger(InquiriesService.name);
  private readonly uploadDir = resolve(
    process.env.MATERIAL_INQUIRY_PRIVATE_UPLOAD_DIR ?? join(process.cwd(), "private-uploads", "material-inquiries"),
  );

  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly email: EmailService,
    private readonly audit: AuditService,
  ) {}

  async create(input: CreateMaterialInquiryDto, files: IncomingFile[] = []) {
    // A filled honeypot is reported as received, but never stored or emailed.
    if (input.websiteTrap?.trim()) return { ok: true, reference: "MI-RECEIVED" };
    if (input.country.trim().length < 2) throw new BadRequestException("Add your country");
    if (input.requestType === "SampleKit" && (input.shippingAddress?.trim().length ?? 0) < 10) {
      throw new BadRequestException("Add the address where the sample kit should be sent");
    }

    if (input.submissionKey) {
      const previous = await this.prisma.materialInquiry.findUnique({
        where: { submissionKey: input.submissionKey },
        select: { reference: true, email: true },
      });
      if (previous) {
        if (previous.email !== input.email.trim().toLowerCase()) {
          throw new ConflictException("This submission key belongs to a different request");
        }
        return { ok: true, reference: previous.reference };
      }
    }

    const staged = await this.stageFiles(files);
    const reference = materialInquiryReference();

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const inquiry = await tx.materialInquiry.create({
          data: {
            reference,
            submissionKey: input.submissionKey ?? null,
            line: input.line,
            name: input.name.trim(),
            email: input.email.trim().toLowerCase(),
            company: input.company?.trim() || null,
            website: input.website?.trim() || null,
            country: input.country.trim(),
            requestType: input.requestType,
            formatSize: input.formatSize?.trim() || null,
            quantity: input.quantity ?? null,
            materialPreference: [...new Set((input.materialPreference ?? []).map((item) => item.trim()).filter(Boolean))].slice(0, 8),
            targetDate: input.targetDate ?? null,
            currency: input.currency ?? null,
            message: input.message.trim(),
            shippingAddress: input.shippingAddress?.trim() || null,
            sourcePath: input.sourcePath?.trim() || null,
            media: staged.length ? { create: staged.map((file) => ({ storagePath: file.storagePath, originalName: file.originalName, mimeType: file.mimeType, size: file.size })) } : undefined,
          },
        });

        await tx.notification.create({
          data: {
            type: "Message",
            title: `New material inquiry from ${inquiry.name}`,
            body: `${lineLabels[inquiry.line] ?? inquiry.line} · ${requestLabels[inquiry.requestType] ?? inquiry.requestType}`,
            href: `/admin/inquiries?open=${inquiry.id}`,
            entityType: "MaterialInquiry",
            entityId: inquiry.id,
          },
        });

        return inquiry;
      });

      await this.sendEmails(created.id);
      return { ok: true, reference: created.reference };
    } catch (error) {
      await Promise.all(staged.map((file) => unlink(file.absolutePath).catch(() => undefined)));
      const uniqueConflict = typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === "P2002";
      if (uniqueConflict && input.submissionKey) {
        const previous = await this.prisma.materialInquiry.findUnique({
          where: { submissionKey: input.submissionKey },
          select: { reference: true, email: true },
        });
        if (previous && previous.email === input.email.trim().toLowerCase()) return { ok: true, reference: previous.reference };
      }
      throw error;
    }
  }

  async listAdmin(query: MaterialInquiryQueryDto) {
    const where: Prisma.MaterialInquiryWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.line) where.line = query.line;
    if (query.requestType) where.requestType = query.requestType;
    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { reference: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { company: { contains: search, mode: "insensitive" } },
        { message: { contains: search, mode: "insensitive" } },
      ];
    }

    const [total, items, newCount] = await Promise.all([
      this.prisma.materialInquiry.count({ where }),
      this.prisma.materialInquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        ...skipTake(query.page, query.pageSize),
        select: {
          id: true,
          reference: true,
          line: true,
          name: true,
          email: true,
          company: true,
          country: true,
          requestType: true,
          formatSize: true,
          status: true,
          createdAt: true,
          _count: { select: { media: true } },
        },
      }),
      this.prisma.materialInquiry.count({ where: { status: "New" } }),
    ]);

    return {
      ...paginated(items.map(({ _count, ...item }) => ({ ...item, mediaCount: _count.media })), total, query.page, query.pageSize),
      newCount,
      emailReadiness: this.email.readiness(),
    };
  }

  async getAdminById(id: string, context: AuditContext) {
    const result = await this.prisma.$transaction(async (tx) => {
      const inquiry = await tx.materialInquiry.findUnique({ where: { id }, include: adminDetail });
      if (!inquiry) return null;
      await tx.notification.updateMany({
        where: { entityType: "MaterialInquiry", entityId: id },
        data: { isRead: true },
      });
      return inquiry;
    });

    if (!result) throw new NotFoundException("Material inquiry not found");
    await this.audit.log({
      adminId: context.adminId,
      action: "material_inquiry.read",
      entityType: "MaterialInquiry",
      entityId: result.id,
      summary: `Opened material inquiry ${result.reference}`,
      ip: context.ip,
      userAgent: context.userAgent,
    });
    return result;
  }

  async update(id: string, dto: UpdateMaterialInquiryDto, context: AuditContext) {
    const existing = await this.prisma.materialInquiry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Material inquiry not found");

    const data: Prisma.MaterialInquiryUpdateInput = {};
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.adminNotes !== undefined) data.adminNotes = dto.adminNotes?.trim() || null;
    if (dto.quoteAmount !== undefined) data.quoteAmount = dto.quoteAmount === null ? null : dto.quoteAmount;
    if (dto.quoteCurrency !== undefined) data.quoteCurrency = dto.quoteCurrency?.toUpperCase() || null;

    const updated = await this.prisma.materialInquiry.update({ where: { id }, data, include: adminDetail });

    await this.audit.log({
      adminId: context.adminId,
      action: "material_inquiry.update",
      entityType: "MaterialInquiry",
      entityId: updated.id,
      summary: `Updated material inquiry ${updated.reference}`,
      metadata: { status: updated.status, quoteAmount: updated.quoteAmount === null ? null : Number(updated.quoteAmount), quoteCurrency: updated.quoteCurrency },
      ip: context.ip,
      userAgent: context.userAgent,
    });

    return updated;
  }

  async reply(id: string, message: string, context: AuditContext) {
    const inquiry = await this.prisma.materialInquiry.findUnique({ where: { id }, select: { id: true, reference: true, name: true, email: true } });
    if (!inquiry) throw new NotFoundException("Material inquiry not found");

    const storeEmail = await this.settings.getStoreEmail();
    const emailSent = await this.email.send({
      to: inquiry.email,
      subject: `Re: material request ${inquiry.reference}`,
      html: renderMaterialInquiryReplyEmail({ name: inquiry.name, reference: inquiry.reference, message: message.trim() }),
      replyTo: storeEmail || undefined,
      idempotencyKey: `material-inquiry:${inquiry.id}:reply:${randomBytes(4).toString("hex")}`,
    });

    await this.audit.log({
      adminId: context.adminId,
      action: "material_inquiry.reply",
      entityType: "MaterialInquiry",
      entityId: inquiry.id,
      summary: `Replied to material inquiry ${inquiry.reference}`,
      metadata: { emailSent },
      ip: context.ip,
      userAgent: context.userAgent,
    });

    return { ok: true, emailSent };
  }

  async getMedia(inquiryId: string, mediaId: string) {
    const media = await this.prisma.materialInquiryMedia.findFirst({ where: { id: mediaId, inquiryId } });
    if (!media) throw new NotFoundException("Attachment not found");
    const absolutePath = resolve(this.uploadDir, media.storagePath);
    if (absolutePath !== this.uploadDir && !absolutePath.startsWith(`${this.uploadDir}${sep}`)) {
      throw new NotFoundException("Attachment not found");
    }
    return { ...media, path: absolutePath };
  }

  private async stageFiles(files: IncomingFile[]): Promise<StagedFile[]> {
    if (!files.length) return [];
    if (files.length > INQUIRY_FILE_LIMIT) throw new BadRequestException(`Add no more than ${INQUIRY_FILE_LIMIT} files`);

    const dateKey = new Date().toISOString().slice(0, 7).replace("-", "");
    const folder = join(this.uploadDir, dateKey);
    await mkdir(folder, { recursive: true });

    const staged: StagedFile[] = [];
    try {
      for (const file of files) {
        if (file.size > INQUIRY_FILE_MAX_BYTES) throw new BadRequestException("Each attachment must be 6 MB or smaller");
        const detected = detectInquiryFile(file.buffer);
        if (!detected) throw new BadRequestException("Use JPEG, PNG, WebP, AVIF or PDF attachments");
        const filename = `${Date.now()}-${randomBytes(6).toString("hex")}${detected.extension}`;
        const absolutePath = join(folder, filename);
        await writeFile(absolutePath, file.buffer);
        staged.push({
          storagePath: `${dateKey}/${filename}`,
          absolutePath,
          originalName: file.originalname.replace(/[^\w.\- ]/g, "_").slice(0, 160) || `attachment${detected.extension}`,
          mimeType: detected.mimeType,
          size: file.buffer.length,
        });
      }
      return staged;
    } catch (error) {
      await Promise.all(staged.map((file) => unlink(file.absolutePath).catch(() => undefined)));
      throw error;
    }
  }

  private async sendEmails(inquiryId: string) {
    try {
      const inquiry = await this.prisma.materialInquiry.findUnique({
        where: { id: inquiryId },
        include: { media: { select: { originalName: true } } },
      });
      if (!inquiry) return;

      const data = {
        reference: inquiry.reference,
        name: inquiry.name,
        email: inquiry.email,
        line: lineLabels[inquiry.line] ?? inquiry.line,
        requestType: requestLabels[inquiry.requestType] ?? inquiry.requestType,
        country: inquiry.country,
        company: inquiry.company,
        website: inquiry.website,
        formatSize: inquiry.formatSize,
        quantity: inquiry.quantity ? quantityLabels[inquiry.quantity] ?? inquiry.quantity : null,
        targetDate: inquiry.targetDate ? targetDateLabels[inquiry.targetDate] ?? inquiry.targetDate : null,
        currency: inquiry.currency,
        materials: inquiry.materialPreference,
        message: inquiry.message,
        shippingAddress: inquiry.shippingAddress,
      };

      const storeEmail = await this.settings.getStoreEmail();
      const [customerSent, adminSent] = await Promise.all([
        this.email.send({
          to: inquiry.email,
          subject: `Material request received — ${inquiry.reference}`,
          html: renderMaterialInquiryCustomerEmail(data),
          replyTo: storeEmail || undefined,
          idempotencyKey: `material-inquiry:${inquiry.id}:customer`,
        }),
        this.email.send({
          to: storeEmail,
          subject: `New material inquiry — ${inquiry.reference}`,
          html: renderMaterialInquiryAdminEmail(data),
          replyTo: inquiry.email,
          idempotencyKey: `material-inquiry:${inquiry.id}:admin`,
        }),
      ]);

      if (!customerSent || !adminSent) {
        this.logger.warn(`Material inquiry ${inquiry.reference} saved, but one or more emails were not accepted by the provider`);
      }
    } catch (error) {
      this.logger.error(`Material inquiry ${inquiryId} was saved, but its emails could not be prepared: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
