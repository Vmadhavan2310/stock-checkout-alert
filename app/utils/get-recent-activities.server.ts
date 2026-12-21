import db from "../db.server";

export async function getRecentActivities(shopId: string, limit: number = 5) {
  const activities = await db.recentActivity.findMany({
    where: {
      shopId: "test_shop_001",
    },
    orderBy: {
      updatedAt: "desc",
    },
    take: limit,
  });

  return activities.map((activity) => {
    let message = "";

    switch (activity.type) {
      case "LOW_STOCK":
        message = `Low Stock alert shown for "${activity.productTitle}"`;
        break;

      case "ZERO_STOCK":
        message = `Sold Out alert shown for "${activity.productTitle}"`;
        break;

      case "REPLACED": {
        const upsellType =
          activity.upsell_type === "none" ? "Unknown" : activity.upsell_type;

        message =
          `"${activity.productTitle}" added from upsell ` + `(${upsellType})`;
        break;
      }
    }

    return {
      id: activity.id,
      type: activity.type,
      message,
      createdAt: activity.createdAt,
      updatedAt: activity.updatedAt,
    };
  });
}
