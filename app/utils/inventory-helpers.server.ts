import { InventoryData, ShopData, StockAlertInput } from "app/types";
import { StockAlertStatus } from "@prisma/client";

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
  inventoryPolicy?: string,
): boolean => {
  if (locationIds.length === 0 || inventoryPolicy === "CONTINUE") {
    return false;
  }

  return true;
};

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
  db: any,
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
  } else if (inventoryQty < lowStockThreshold) {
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
    return db.inventory_stock_alert.deleteMany({
      where: {
        shopId,
        variantId,
      },
    });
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
