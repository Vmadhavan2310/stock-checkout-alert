import db from "../db.server";
import type { AdminClient } from "./market-shipping.server";

/**
 * Whether the app is installed right now. Uninstall webhooks can arrive after
 * a reinstall. Throws if Shopify can't tell us, so the webhook is sent again.
 */
export async function isInstalled(admin: AdminClient | undefined) {
  if (!admin) return false;

  try {
    await admin.graphql(`query InstallCheck { shop { id } }`);
    return true;
  } catch (error) {
    // Uninstalling revokes the token
    if (error instanceof Response && error.status === 401) return false;
    throw error;
  }
}

/** Deletes everything stored for a shop that no longer has the app. */
export async function deleteShopData(shop: string) {
  // Deleting region_stock also deletes its region_option_stock rows
  await db.$transaction([
    db.inventory_stock_alert.deleteMany({ where: { shopName: shop } }),
    db.recentActivity.deleteMany({ where: { shopName: shop } }),
    db.region_stock.deleteMany({ where: { shopName: shop } }),
    db.onboardingStatus.deleteMany({ where: { shop } }),
    db.session.deleteMany({ where: { shop } }),
  ]);
}

/**
 * For a shop that has reinstalled: deletes only what the earlier installation
 * left behind. The session is kept, because it belongs to the new one.
 */
export async function deleteShopDataBefore(shop: string, uninstalledAt: Date) {
  const lte = uninstalledAt;

  await db.$transaction([
    db.inventory_stock_alert.deleteMany({
      where: { shopName: shop, updated_at: { lte } },
    }),
    db.recentActivity.deleteMany({
      where: { shopName: shop, updatedAt: { lte } },
    }),
    db.region_stock.deleteMany({
      where: { shopName: shop, updated_at: { lte } },
    }),
    db.onboardingStatus.deleteMany({ where: { shop, completedAt: { lte } } }),
  ]);
}
