import { CalendarDays, Clock3 } from "lucide-react";
import { formatRelativeTime } from "app/utils/activity-formatters";

type ActivityItem = {
  id: string;
  type: "LOW_STOCK" | "ZERO_STOCK" | "REPLACED";
  message: string;
  createdAt: Date;
  updatedAt: Date;
};

type RecentActivityProps = {
  activities: ActivityItem[];
};

export default function RecentActivity({ activities }: RecentActivityProps) {
  const formattedActivities = activities.map((activity) => ({
    id: activity.id,
    message: activity.message,
    time: formatRelativeTime(activity.updatedAt),
  }));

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

      {formattedActivities.length > 0 ? (
        <ul className="m-0 p-0 font-['Inter',sans-serif]">
          {formattedActivities.map((item, index) => {
            const isLast = index === formattedActivities.length - 1;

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
                <span className="min-w-0 flex-1 text-[11px] leading-4 font-medium text-[#12161c]">
                  {item.message}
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
        <s-table paginate hasNextPage hasPreviousPage>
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
          </s-table-header-row>

          <s-table-body>
            {formattedActivities.map((activity) => (
              <s-table-row key={activity.id}>
                <s-table-cell>
                  <s-stack direction="inline">
                    <s-text>{activity.time}</s-text>
                  </s-stack>
                </s-table-cell>
                <s-table-cell>
                  <s-stack direction="inline">
                    <s-text>{activity.message}</s-text>
                  </s-stack>
                </s-table-cell>
              </s-table-row>
            ))}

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
