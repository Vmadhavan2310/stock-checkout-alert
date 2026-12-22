import db from "../db.server";

export async function getRecentActivities(
  _shopId: string,
  limit: number = 5,
  page = 1,
) {
  const safePage = Math.max(1, page);
  const pageSize = limit;
  const skip = (safePage - 1) * pageSize;

  // Fetch activities and total count simultaneously
  const [activities, totalCount] = await Promise.all([
    db.recentActivity.findMany({
      where: {
        shopId: _shopId,
      },
      orderBy: {
        updatedAt: "desc",
      },
      take: pageSize,
      skip,
    }),

    db.recentActivity.count({
      where: {
        shopId: _shopId,
      },
    }),
  ]);

  const formattedActivities = activities.map((activity) => {
    let message = "";

    switch (activity.type) {
      case "LOW_STOCK":
        message = `Low Stock alert shown for `;
        break;

      case "ZERO_STOCK":
        message = `Sold Out alert shown for `;
        break;

      case "REPLACED": {
        const upsellType =
          activity.upsell_type === "none" ? "Unknown" : activity.upsell_type;

        message = ` added from upsell (${upsellType})`;
        break;
      }
    }

    return {
      id: activity.id,
      type: activity.type,
      message,
      createdAt: activity.createdAt,
      updatedAt: activity.updatedAt,
      event: activity.type,
      variandId: activity.variantId,
      productTitle: activity.productTitle,
      productId: activity.productId
    };
  });

  return {
    activities: formattedActivities,
    totalCount,
    totalPages: Math.ceil(totalCount / pageSize),
    currentPage: safePage,
    hasNextPage: safePage < Math.ceil(totalCount / pageSize),
  };
}
