import { CalendarDays, Clock3 } from "lucide-react";
import type { ActivityType } from "app/types";

const activities: ActivityType[] = [
  { time: "2 min ago", text: "Low stock alert shown for “Hydrating Toner”" },
  {
    time: "6 min ago",
    text: "Upsell recommendation clicked for “Face Moisturizer”",
  },
  { time: "12 min ago", text: "Low stock alert shown for “Vitamin C Serum”" },
];

export default function RecentActivity() {
  return (
    <s-section>
      <div className="flex items-center justify-between gap-4 pb-4">
        <h2 className="font-['Space_Grotesk'] text-xl font-bold">
          Recent activity
        </h2>
        {activities.length > 0  && <s-link>View All</s-link>}
      </div>
      {activities.length > 0 ? (
        <ul className="m-0 p-0 font-['Inter',sans-serif]">
          {activities.map((item, index) => {
            const isLast = index === activities.length - 1;
            return (
              <li
                key={item.text}
                className="relative flex list-none items-center gap-3 py-[14px] pl-6 sm:gap-4"
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1/2 z-[1] -mt-[6px] h-[12px] w-[12px] rounded-full ${isLast ? "bg-[#b9b4a6]" : "bg-[#0b7a55]"}`}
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
                <span className="min-w-0 flex-1 text-xs font-medium text-[#12161c]">
                  {item.text}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="rounded-2xl bg-white p-6">
          {/* Empty State */}
          <div className="flex flex-col items-center justify-center py-4 text-center border-[#a3f0c4]">
            {/* Illustration */}
            <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#a3f0c4]">
              <CalendarDays size={40} strokeWidth={1.3} />

              <div className="absolute -bottom-2 -right-3 flex h-11 w-11 items-center justify-center rounded-full border-4 border-white bg-[#a3f0c4]">
                <Clock3 size={18} strokeWidth={1.8} />
              </div>
            </div>

            {/* Message */}
            <h3 className="text-lg font-semibold text-gray-900">
              No recent activity yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              Latest actions will appear here.
            </p>
          </div>
        </div>
      )}
    </s-section>
  );
}
