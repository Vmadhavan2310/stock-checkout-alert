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
  const Title = heading ? "h2" : "h3";

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-2">
        {icon && (
          <img
            src={icon}
            alt=""
            aria-hidden="true"
            className="h-12 w-12 shrink-0"
          />
        )}
        <div className="min-w-0">
          <Title
            className={
              heading ? "font-['Space_Grotesk'] text-xl font-bold" : undefined
            }
          >
            {title}
          </Title>
          <p className="text-xs text-[#616161]">{description}</p>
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
