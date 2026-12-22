type ActivityType = {
  time: string;
  text: string;
};

type Activity = {
  type: "LOW_STOCK" | "ZERO_STOCK" | "REPLACED";
  productTitle: string;
  updatedAt: string | Date;
  upsell_type?: string;
  replacedTitle?: string;
};

export function formatRelativeTime(date: string | Date, now = Date.now()) {
  const diff = Math.max(0, now - new Date(date).getTime());

  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);

  return `${days} day${days > 1 ? "s" : ""} ago`;
}

export function formatActivities(activities: Activity[]): ActivityType[] {
  return activities.map((activity) => {
    let text = "";

    switch (activity.type) {
      case "LOW_STOCK":
        text = `Low stock alert shown for “${activity.productTitle}”`;
        break;

      case "ZERO_STOCK":
        text = `Sold out alert shown for “${activity.productTitle}”`;
        break;

      case "REPLACED":
        text =
          activity.upsell_type === "manual"
            ? `“${activity.productTitle}” added from upsell (manual)`
            : `“${activity.productTitle}” added from upsell (${activity.upsell_type}), instead of “${activity.replacedTitle}”`;
        break;
    }

    return {
      time: formatRelativeTime(activity.updatedAt),
      text,
    };
  });
}
