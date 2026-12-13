const activity = [
  { time: "2 min ago", text: "Low stock alert shown for “Hydrating Toner”" },
  { time: "6 min ago", text: "Upsell recommendation clicked for “Face Moisturizer”" },
  { time: "12 min ago", text: "Low stock alert shown for “Vitamin C Serum”" },
];

export default function RecentActivity() {
  return (
    <s-section>
      <div className="flex items-center justify-between gap-4 pb-4">
        <h2 className="font-['Space_Grotesk'] text-xl font-bold">Recent activity</h2>
        <s-link>View All</s-link>
      </div>
      <ul className="m-0 p-0 font-['Inter',sans-serif]">
        {activity.map((item, index) => {
          const isLast = index === activity.length - 1;
          return (
            <li key={item.text} className="relative flex list-none items-center gap-3 py-[14px] pl-6 sm:gap-4">
              <span className={`absolute left-0 top-1/2 z-[1] -mt-[6px] h-[12px] w-[12px] rounded-full ${isLast ? "bg-[#b9b4a6]" : "bg-[#0b7a55]"}`} />
              {!isLast && (
                <span className="absolute -bottom-[50%] left-[5px] top-1/2 w-[2px] bg-[#e4dfd1]" />
              )}
              <span className="w-[72px] flex-none text-xs text-[#5b6068]">{item.time}</span>
              <span className="min-w-0 flex-1 text-xs font-medium text-[#12161c]">{item.text}</span>
            </li>
          );
        })}
      </ul>
    </s-section>
  );
}