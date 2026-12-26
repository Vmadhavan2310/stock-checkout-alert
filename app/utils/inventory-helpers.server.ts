import { InventoryData, ShopData, StockAlertInput } from "app/types";
import { StockAlertStatus, type PrismaClient } from "@prisma/client";

export const getProfileLocationIds = (
  shopData: ShopData,
  webhookLocationId: string,
): string[] => {
  const profileLocationGroups =
    shopData?.inventoryItem?.variant?.deliveryProfile?.profileLocationGroups ??
    [];

  const profileLocations = profileLocationGroups.flatMap(
    ({ locationGroup }) => locationGroup?.locations?.nodes ?? [],
  );

  const isLocationMatched = profileLocations.some(
    (location) => location.id === webhookLocationId,
  );

  if (!isLocationMatched) return [];

  return profileLocations
    .filter(
      (location) =>
        location.isActive === true && location.fulfillsOnlineOrders === true,
    )
    .map((location) => location.id);
};

export const shouldProcessInventory = (
  locationIds: string[],
): boolean => locationIds.length > 0;

/**
 * Whether a variant can sell out at all. Untracked items report a quantity of
 * 0, and "continue selling" items stay buyable at 0, so neither is sold out.
 */
export const canSellOut = (
  tracked?: boolean,
  inventoryPolicy?: string,
): boolean => tracked === true && inventoryPolicy !== "CONTINUE";

export const clearStockAlert = (
  db: PrismaClient,
  shopId: string,
  variantId: string,
) => db.inventory_stock_alert.deleteMany({ where: { shopId, variantId } });

export const getTotalAvailableQuantity = (
  shopData: InventoryData,
  locationIds: string[],
): number => {
  if (locationIds.length === 0) return 0;

  const inventoryLevels =
    shopData?.inventoryItem?.variant?.inventoryItem?.inventoryLevels?.nodes ??
    [];

  return inventoryLevels
    .filter((level) => locationIds.includes(level.location.id))
    .reduce((total, level) => {
      const availableQuantity = level.quantities.find(
        (quantity) => quantity.name === "available",
      );

      return total + (availableQuantity?.quantity ?? 0);
    }, 0);
};

export const updateInventoryStockAlert = async (
  db: PrismaClient,
  data: StockAlertInput,
) => {
  const {
    shopId,
    shopName,
    variantId,
    productId,
    inventoryItemId,
    inventoryQty,
    lowStockThreshold,
    updatedAt,
  } = data;

  let status: StockAlertStatus | null = null;

  if (inventoryQty <= 0) {
    status = StockAlertStatus.ZERO_STOCK;
  } else if (inventoryQty <= lowStockThreshold) {
    status = StockAlertStatus.LOW_STOCK;
  }

  const where = {
    shopId_variantId: {
      shopId,
      variantId,
    },
  };

  // Remove existing alert when inventory is back in stock.
  if (!status) {
    return clearStockAlert(db, shopId, variantId);
  }

  return db.inventory_stock_alert.upsert({
    where,
    create: {
      shopId,
      shopName,
      variantId,
      productId,
      inventoryItemId,
      inventoryQty,
      lowStockThreshold,
      status,
      created_at: updatedAt,
      updated_at: updatedAt,
    },
    update: {
      shopName,
      productId,
      inventoryItemId,
      inventoryQty,
      lowStockThreshold,
      status,
      updated_at: updatedAt,
    },
  });
};
