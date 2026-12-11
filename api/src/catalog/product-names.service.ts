import { Injectable } from "@nestjs/common";
import { AuditService } from "../audit/audit.service";
import type { AuditContext } from "../common/types/audit-context";
import { PrismaService } from "../prisma/prisma.service";
import { ApplyProductNamesDto } from "./dto/product-names.dto";
import { buildProductNameProposals, type ProductNameSource } from "./product-names";

@Injectable()
export class ProductNamesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async proposals() {
    const products = await this.prisma.product.findMany({
      where: { status: "Published" },
      orderBy: { name: "asc" },
      select: {
        id: true,
        sku: true,
        slug: true,
        name: true,
        description: true,
        lengthMm: true,
        widthMm: true,
        heightMm: true,
        origin: true,
        mohsHardness: true,
        category: { select: { slug: true } },
      },
    });
    const sources: ProductNameSource[] = products.map((product) => ({
      id: product.id,
      sku: product.sku,
      slug: product.slug,
      name: product.name,
      description: product.description,
      categorySlug: product.category.slug,
      lengthMm: product.lengthMm,
      widthMm: product.widthMm,
      heightMm: product.heightMm,
      origin: product.origin,
      mohsHardness: product.mohsHardness,
    }));
    return buildProductNameProposals(sources);
  }

  async apply(input: ApplyProductNamesDto, context: AuditContext) {
    const { items } = await this.proposals();
    const byId = new Map(items.map((item) => [item.id, item]));
    const seen = new Set<string>();
    const updates = input.items.flatMap((requested) => {
      if (seen.has(requested.id)) return [];
      seen.add(requested.id);
      const proposal = byId.get(requested.id);
      if (!proposal || !proposal.change || proposal.name !== requested.expectedName) return [];
      return [{ id: proposal.id, name: proposal.proposedName, previousName: proposal.name }];
    });

    if (!updates.length) return { updated: 0, skipped: input.items.length };

    await this.prisma.$transaction(
      updates.map((update) => this.prisma.product.update({ where: { id: update.id }, data: { name: update.name } })),
      { timeout: 30_000 },
    );

    await this.audit.log({
      adminId: context.adminId,
      action: "product.rename",
      entityType: "Product",
      summary: `Renamed ${updates.length} product${updates.length === 1 ? "" : "s"} from the name proposal preview`,
      metadata: { updated: updates.length, skipped: input.items.length - updates.length, examples: updates.slice(0, 5) },
      ip: context.ip,
      userAgent: context.userAgent,
    });

    return { updated: updates.length, skipped: input.items.length - updates.length };
  }
}
