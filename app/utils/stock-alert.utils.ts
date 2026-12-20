import { ActiveProfileShopData, ProfileInventoryData } from "app/types";

export const getActiveProfileLocationIds = (
  shopData: ActiveProfileShopData,
): string[] => {
  const profileLocationGroups =
    shopData?.productVariant?.deliveryProfile?.profileLocationGroups ?? [];

  const profileLocations = profileLocationGroups.flatMap(
    ({ locationGroup }) => locationGroup?.locations?.nodes ?? [],
  );

  return profileLocations
    .filter(
      (location) =>
        location.isActive === true && location.fulfillsOnlineOrders === true,
    )
    .map((location) => location.id);
};


export const getTotalProfileAvailableQuantity = (
  inventoryData: ProfileInventoryData,
  profileLocationIds: string[],
): number => {
  if (profileLocationIds.length === 0) return 0;

  const inventoryLevels =
    inventoryData?.productVariant?.inventoryItem?.inventoryLevels?.nodes ?? [];

  return inventoryLevels
    .filter((level) => profileLocationIds.includes(level.location.id))
    .reduce((total, level) => {
      const availableQuantity = level.quantities.find(
        (quantity) => quantity.name === "available",
      );

      return total + (availableQuantity?.quantity ?? 0);
    }, 0);
};