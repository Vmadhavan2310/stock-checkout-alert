import { StockAlertType } from "app/routes/app._index";

type ToggleRowProps = {
  title: string;
  description: string;
  heading?: boolean;
  icon?: string;
  enabled?: boolean;
  toggleKey: keyof StockAlertType;
  handleToggle?: (key: keyof StockAlertType, value: boolean) => void;
};

export default function ToggleRow({ title, description, heading, icon, enabled, handleToggle, toggleKey } : ToggleRowProps) {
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
        <h4>{description}</h4>
      </div>
      <s-switch accessibilityLabel={title} checked={enabled} name="enabled" onChange={(e) => handleToggle?.(toggleKey, Boolean(e.currentTarget.checked) )}/>
    </div>
  );
}