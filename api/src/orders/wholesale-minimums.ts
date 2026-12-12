import type { PrismaService } from "../prisma/prisma.service";

export type WholesaleMinimums = { minimumSubtotalUsd: number; minimumPieces: number };

/** The order minimum a wholesale cart must clear: a subtotal or a piece count, whichever comes first. */
export async function readWholesaleMinimums(prisma: PrismaService): Promise<WholesaleMinimums> {
  const rows = await prisma.siteSetting.findMany({
    where: { key: { in: ["wholesale.minimumSubtotalUsd", "wholesale.minimumPieces"] } },
    select: { key: true, value: true },
  });
  const values = new Map(rows.map((row) => [row.key, row.value]));
  const subtotal = Number(values.get("wholesale.minimumSubtotalUsd") ?? 300);
  const pieces = Number(values.get("wholesale.minimumPieces") ?? 100);
  return {
    minimumSubtotalUsd: Number.isFinite(subtotal) && subtotal >= 0 ? subtotal : 300,
    minimumPieces: Number.isInteger(pieces) && pieces >= 0 ? pieces : 100,
  };
}
