import { useEffect, useState } from "react";
import { CalendarDays, Clock3 } from "lucide-react";
import { formatRelativeTime } from "app/utils/activity-formatters";
import { useAppBridge } from "@shopify/app-bridge-react";

type ActivityItem = {
  id: string;
  type: "LOW_STOCK" | "ZERO_STOCK" | "REPLACED";
  message: string;
  createdAt: Date;
  updatedAt: Date;
  variandId: string;
  productTitle: string;
  productId: string | null;
};

type RecentActivityProps = {
  activities: ActivityItem[];
  initialActivities: ActivityItem[];
  renderTime: number;
  handleNext: () => void;
  handlePrev: () => void;
  isLoading: boolean;
  nextDisabled: boolean;
  prevDisabled: boolean;
};

const getActivityDetails = (type: ActivityItem["type"]) => {
  const config = {
    LOW_STOCK: {
      event: "Low Stock",
      tone: "warning",
    },
    ZERO_STOCK: {
      event: "Sold Out",
      tone: "critical",
    },
    REPLACED: {
      event: "Added",
      tone: "success",
    },
  } as const;

  return config[type];
};

// Keeps each entry of the home list on one line; the modal shows full titles
const TITLE_LENGTHS = {
  HOME_TITLE_LENGTH: 32,
  VIEW_TITLE_LENGTH: 60,
} as const;

type LengthType = keyof typeof TITLE_LENGTHS;

const truncateTitle = (title: string, lengthType: LengthType): string => {
  const maxLength = TITLE_LENGTHS[lengthType];

  return title.length > maxLength
    ? `${title.slice(0, maxLength - 1).trimEnd()}…`
    : title;
};


export default function RecentActivity({
  activities,
  handleNext,
  handlePrev,
  initialActivities,
  renderTime,
  isLoading,
  nextDisabled,
  prevDisabled,
}: RecentActivityProps) {
  const [now, setNow] = useState<number | null>(null);
  const shopifyAppBridge = useAppBridge();
  useEffect(() => {
    setNow(Date.now());
  }, []);
  const isHydrated = now !== null;
  const referenceTime = now ?? renderTime;

  const formattedActivities = activities.map((activity) => ({
    id: activity.id,
    message: activity.message,
    time: formatRelativeTime(activity.updatedAt, referenceTime),
    event: activity.type,
    variandId: activity.variandId,
    productTitle: activity.productTitle,
    productId: activity.productId,
  }));

  const initialActivity = initialActivities.slice(0, 5).map((activity) => ({
    id: activity.id,
    message: activity.message,
    time: formatRelativeTime(activity.updatedAt, referenceTime),
    event: activity.type,
    variandId: activity.variandId,
    productTitle: activity.productTitle,
    productId: activity.productId,
  }));
  const editVariantIntent = async (productId: string) => {
    try {
      if (!shopifyAppBridge.intents?.invoke) {
        console.error("Intents API is unavailable");
        return;
      }

      const activity = await shopifyAppBridge.intents.invoke(
        "edit:shopify/Product",
        {
          value: productId,        },
      );

      const response = await activity.complete;
      console.log("Variant intent completed:", response);

      if (response?.code === "error") {
        console.error("Variant intent error:", response.message);
      }
    } catch (error) {
      console.error("Failed to invoke variant intent:", error);
    }
  };
  return (
    <s-section>
      <div className="flex items-center justify-between gap-4 pb-4">
        <h2 className="font-['Space_Grotesk'] text-xl font-bold">
          Recent activity
        </h2>

        {formattedActivities.length > 0 && (
          <s-link commandFor="activities" command="--show">
            View All
          </s-link>
        )}
      </div>

      {initialActivity.length > 0 ? (
        <ul className="m-0 p-0 font-['Inter',sans-serif]">
          {initialActivity.map((item, index) => {
            const isLast = index === initialActivity.length - 1;
            const productId = item.productId;
            const shortTitle = truncateTitle(item.productTitle, 'HOME_TITLE_LENGTH');

            return (
              <li
                key={item.id}
                className="relative flex list-none items-center gap-3 py-[14px] pl-6 sm:gap-4"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 z-[1] -mt-[6px] h-[12px] w-[12px] rounded-full bg-[#0b7a55]"
                />

                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-[50%] left-[5px] top-1/2 w-[2px] bg-[#e4dfd1]"
                  />
                )}

                <span className="w-[72px] flex-none text-xs text-[#5b6068]">
                  {item.time}
                </span>
                <span
                  title={item.productTitle}
                  className="min-w-0 flex-1 text-[11px] leading-4 font-medium text-[#12161c]"
                >
                  {item.event === "REPLACED" ? (
                    <>
                      {productId !== null ? (
                        <s-link
                          accessibilityLabel={item.productTitle}
                          onClick={() =>
                            editVariantIntent(productId)
                          }
                        >
                          {shortTitle}
                        </s-link>
                      ) : (
                        shortTitle
                      )}{" "}
                      {item.message}
                    </>
                  ) : (
                    <>
                      {item.message}{" "}
                      {productId !== null ? (
                        <s-link
                          accessibilityLabel={item.productTitle}
                          onClick={() =>
                            editVariantIntent(productId)
                          }
                        >
                          {shortTitle}
                        </s-link>
                      ) : (
                        shortTitle
                      )}
                    </>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="rounded-2xl bg-white p-2">
          <div className="flex flex-col items-center justify-center border-[#a3f0c4] text-center">
            <div className="relative mb-6 flex h-14 w-14 items-center justify-center rounded-3xl bg-[#a3f0c4]">
              <CalendarDays size={40} strokeWidth={1.3} />

              <div className="absolute -bottom-2 -right-3 flex h-11 w-11 items-center justify-center rounded-full border-4 border-white bg-[#a3f0c4]">
                <Clock3 size={18} strokeWidth={1.8} />
              </div>
            </div>

            <h3 className="text-lg font-semibold text-gray-900">
              No recent activity yet
            </h3>

            <p className="max-w-sm text-xs text-gray-500">
              Latest actions will appear here.
            </p>
          </div>
        </div>
      )}
      <s-modal id="activities" heading="Activity Logs">
        <s-table
          paginate
          hasNextPage={!nextDisabled}
          hasPreviousPage={!prevDisabled}
          onNextPage={isHydrated ? handleNext : undefined}
          onPreviousPage={isHydrated ? handlePrev : undefined}
          loading={isLoading}
        >
          <s-table-header-row>
            <s-table-header listSlot="primary">
              <s-stack direction="inline">
                <s-text>Time</s-text>
              </s-stack>
            </s-table-header>
            <s-table-header listSlot="secondary">
              <s-stack direction="inline" justifyContent="center">
                <s-text>Logs</s-text>
              </s-stack>
            </s-table-header>

            <s-table-header listSlot="secondary">
              <s-stack direction="inline" justifyContent="center">
                <s-text>Event</s-text>
              </s-stack>
            </s-table-header>
          </s-table-header-row>

          <s-table-body>
            {formattedActivities.map((activity, index) => {
              const productId = activity.productId;

              return (
                <s-table-row key={activity.id}>
                  <s-table-cell>
                    <s-stack direction="inline">
                      <s-text>{activity.time}</s-text>
                    </s-stack>
                  </s-table-cell>
                  <s-table-cell>
                    <s-stack
                      direction="inline"
                      background={index % 2 ? "subdued" : "strong"}
                      paddingBlock="small-400"
                      paddingInline="small"
                    >
                      {activity.event === "REPLACED" ? (
                        <s-stack direction="inline" gap="small-500">
                          {productId !== null ? (
                            <s-link
                              onClick={() =>
                                editVariantIntent(productId)
                              }
                            >
                              {truncateTitle(activity.productTitle, 'VIEW_TITLE_LENGTH')}
                            </s-link>
                          ) : (
                            truncateTitle(activity.productTitle, 'VIEW_TITLE_LENGTH')
                          )}{" "}
                          {activity.message}
                        </s-stack>
                      ) : (
                        <s-stack direction="inline" gap="small-500">
                          {activity.message}{" "}
                          {productId !== null ? (
                            <s-link
                              onClick={() =>
                                editVariantIntent(productId)
                              }
                            >
                              {truncateTitle(activity.productTitle, 'VIEW_TITLE_LENGTH')}
                            </s-link>
                          ) : (
                            truncateTitle(activity.productTitle, 'VIEW_TITLE_LENGTH')
                          )}
                        </s-stack>
                      )}{" "}
                    </s-stack>
                  </s-table-cell>
                  <s-table-cell>
                    <s-stack direction="inline" justifyContent="center">
                      <s-badge tone={getActivityDetails(activity.event)?.tone}>
                        {getActivityDetails(activity.event).event}
                      </s-badge>
                    </s-stack>
                  </s-table-cell>
                </s-table-row>
              );
            })}
          </s-table-body>
        </s-table>
        <s-button
          slot="primary-action"
          variant="primary"
          commandFor="activities"
          command="--hide"
        >
          Close
        </s-button>
      </s-modal>
    </s-section>
  );
}
