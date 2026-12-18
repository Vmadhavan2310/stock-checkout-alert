import type {
  SmartUpsellType,
  StockAlertType,
  ToggleRowProps,
} from "app/types";

export default function ToggleRow<T extends StockAlertType | SmartUpsellType>({
  title,
  description,
  heading,
  icon,
  enabled,
  handleToggle,
  toggleKey,
}: ToggleRowProps<T>) {
  return (
    <div
      className={`flex justify-between gap-4 items-center`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {icon && (
            <img
              src={icon}
              alt=""
              aria-hidden="true"
              className="h-12 w-12 shrink-0"
            />
          )}
          {heading ? (
            <div>

            <h2 className="font-['Space_Grotesk'] text-xl font-bold">
              {title}
            </h2>
                    <p className="text-xs text-[#616161]">{description}</p>

            </div>
          ) : (
            <h4>{title}</h4>
          )}
        </div>
      </div>
      <s-switch
        accessibilityLabel={title}
        checked={enabled}
        name={String(toggleKey)}
        onChange={(event) =>
          handleToggle(toggleKey, Boolean(event.currentTarget.checked))
        }
      />
    </div>
  );
}
