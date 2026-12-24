import type { PrismaClient } from "@prisma/client";
import type { RegionalInventoryResult } from "./market-shipping";

/** Deletes every region of these variants, so checkout shows no alert. */
export const clearRegionStock = (
  db: PrismaClient,
  shopId: string,
  variantIds: string[],
) =>
  db.region_stock.deleteMany({
    where: { shopId, variantId: { in: variantIds } },
  });

/**
 * Replaces a variant's saved regions with the new result, all or nothing.
 * Unknown regions keep their rows. Regions that can't be shipped to, or no
 * longer exist, are removed. Returns false if a newer result is already saved.
 */
export const saveRegionStock = (
  db: PrismaClient,
  {
    shopId,
    variantId,
    updatedAt,
    result: { payloads, unknownRegions },
  }: {
    shopId: string;
    variantId: string;
    updatedAt: Date;
    result: RegionalInventoryResult;
  },
): Promise<boolean> =>
  db.$transaction(
    async (tx) => {
      // One save at a time per variant: webhooks can arrive together
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`${shopId}:${variantId}`}, 0))`;

      const newer = await tx.region_stock.findFirst({
        where: { shopId, variantId, updated_at: { gt: updatedAt } },
        select: { id: true },
      });
      if (newer) return false;

      // Their options are deleted with them (cascade)
      await tx.region_stock.deleteMany({
        where: { shopId, variantId, region: { notIn: unknownRegions } },
      });

      await tx.region_stock.createMany({
        data: payloads.map((payload) => ({
          shopId,
          shopName: payload.shopName,
          variantId,
          productId: payload.productId,
          inventoryItemId: payload.inventoryItemId,
          region: payload.region,
          marketId: payload.marketId,
          totalAvailable: payload.totalAvailable,
          lowStockThreshold: payload.lowStockThreshold,
          status: payload.status,
          updated_at: updatedAt,
        })),
      });
      await tx.region_option_stock.createMany({
        data: payloads.flatMap(({ region, options }) =>
          options.map((option) => ({ shopId, variantId, region, ...option })),
        ),
      });
      return true;
    },
    { maxWait: 5_000, timeout: 15_000 },
  );
