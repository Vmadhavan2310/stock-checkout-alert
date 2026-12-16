import { SmartUpsellType, StockAlertType } from "app/routes/app._index";

interface ToggleRowProps<T> {
  title: string;
  description: string;
  heading?: boolean;
  icon?: string;
  enabled?: boolean;
  toggleKey: keyof T;
  handleToggle?: (key: keyof T, value: boolean) => void;
};

export default function ToggleRow<T extends StockAlertType | SmartUpsellType>({ title, description, heading, icon, enabled, handleToggle, toggleKey } : ToggleRowProps<T>) {
  return (
    <div className={`flex justify-between gap-4 ${heading ? "items-start" : "items-center"}`}>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {icon && <img src={icon} alt="" className="h-12 w-12 shrink-0" />}
          {heading ? (
            <h2 className="font-['Space_Grotesk'] text-xl font-bold">{title}</h2>
          ) : (
            <h4>{title}</h4>
          )}
        </div>
        <h4 className="text-xs text-[#616161]">{description}</h4>
      </div>
      <s-switch accessibilityLabel={title} checked={enabled} name="enabled" onChange={(e) => handleToggle?.(toggleKey, Boolean(e.currentTarget.checked) )}/>
    </div>
  );
}