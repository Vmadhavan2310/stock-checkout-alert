import { LayoutPickerPropTypes, UpsellLayout } from "app/types";
import type { ReactNode } from "react";
import { ArrowUpFromLine, ArrowDownFromLine } from "lucide-react";

const block = "rounded bg-[#a3f0c4]";

const OPTIONS: { value: UpsellLayout; label: string; preview: ReactNode }[] = [
  {
    value: "grid",
    label: "Grid",
    preview: (
      <span className="grid w-full grid-cols-2 gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`block h-5 ${block}`} />
        ))}
      </span>
    ),
  },
  {
    value: "column",
    label: "Column",
    preview: (
      <span className="flex w-full flex-col gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex items-center gap-2">
            <span className={`block h-4 w-4 shrink-0 ${block}`} />
            <span className="block h-1.5 flex-1 rounded bg-[#a3f0c4]" />
          </span>
        ))}
      </span>
    ),
  },
  {
    value: "row",
    label: "Row",
    preview: (
      // Third card is cut off to hint at the "next card peeking" behavior
      <span className="flex w-full gap-1.5 overflow-hidden">
        <span className={`block h-10 w-12 shrink-0 ${block}`} />
        <span className={`block h-10 w-12 shrink-0 ${block}`} />
        <span className={`block h-10 w-12 shrink-0 ${block}`} />
      </span>
    ),
  },
];

const ARROW_POSITIONS = [
  { value: "top", label: "Arrows at the top", Icon: ArrowUpFromLine },
  { value: "bottom", label: "Arrows at the bottom", Icon: ArrowDownFromLine },
] as const;

export function LayoutPicker({
  smartUpsell,
  updateSmartUpsell,
}: LayoutPickerPropTypes) {
  return (
    <div>
      <div className="flex justify-between items-center">
        <div className="pb-4">
          <h3>Layout</h3>
          <p className="text-xs text-[#616161]">
            Choose how suggestions look at checkout
          </p>
        </div>
        <div
          role="group"
          aria-label="Arrow position"
          className="flex rounded-sm border border-gray-200"
        >
          {ARROW_POSITIONS.map(({ value, label, Icon }) => {
            const selected = smartUpsell.arrowPosition === value;

            return (
              <button
                key={value}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={selected}
                className={`cursor-pointer px-2 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12161c] ${selected ? "bg-[#12161c]" : ""}`}
                onClick={() =>
                  updateSmartUpsell((prev) => ({
                    ...prev,
                    arrowPosition: value,
                  }))
                }
              >
                <Icon
                  aria-hidden="true"
                  size={18}
                  color={selected ? "#ffffff" : "#12161c"}
                />
              </button>
            );
          })}
        </div>
      </div>
      <fieldset className="grid grid-cols-3 gap-3 border-0 p-0">
        <legend className="sr-only">Upsell layout</legend>
        {OPTIONS.map((option) => (
          <label key={option.value} className="relative cursor-pointer">
            <input
              type="radio"
              name="upsell_layout"
              value={option.value}
              checked={smartUpsell.layout === option.value}
              onChange={() =>
                updateSmartUpsell((prev) => ({ ...prev, layout: option.value }))
              }
              className="peer sr-only"
            />
            <span className="flex flex-col items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 text-sm font-medium text-gray-700 transition hover:border-gray-300 peer-checked:border-gray-900 peer-checked:text-gray-900 peer-checked:ring-2 peer-checked:ring-[#b5f0cb] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#12161c]">
              <span aria-hidden="true" className="flex h-12 w-full items-center">
                {option.preview}
              </span>
              {option.label}
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
