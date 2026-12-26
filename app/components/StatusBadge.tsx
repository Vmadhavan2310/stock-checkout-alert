const BADGES = {
  notTracking: {
    label: "Not tracking yet",
    box: "bg-[#3a2e12] text-[#ffd27a]",
    dot: "bg-[#ffb020]",
  },
  paused: {
    label: "Paused",
    box: "bg-[#2a2d34] text-[#c9cdd4]",
    dot: "bg-[#9aa0aa]",
  },
  live: {
    label: "Live on your checkout",
    box: "bg-[#1f3a2e] text-[#a3f0c4]",
    dot: "bg-[#a3f0c4] motion-safe:animate-pulse",
  },
};

type StatusBadgeProps = {
  // undefined = not known yet, so no badge is shown
  isPlaced: boolean | undefined;
  stockAlertActive: boolean;
};

export default function StatusBadge({
  isPlaced,
  stockAlertActive,
}: StatusBadgeProps) {
  if (isPlaced === undefined) return null;

  const badge = !isPlaced
    ? BADGES.notTracking
    : stockAlertActive
      ? BADGES.live
      : BADGES.paused;

  return (
    <p className={`w-max rounded-full p-2 text-xs font-semibold ${badge.box}`}>
      <span
        aria-hidden="true"
        className={`mr-[5px] inline-block h-[10px] w-[10px] rounded-full ${badge.dot}`}
      />
      {badge.label}
    </p>
  );
}
