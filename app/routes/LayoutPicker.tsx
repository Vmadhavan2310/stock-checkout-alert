import {
  LayoutPickerPropTypes,
  UpsellLayout,
} from "app/types";
import type { ReactNode } from "react";

const block = "rounded bg-[#a3f0c4]";

const OPTIONS: { value: UpsellLayout; label: string; preview: ReactNode }[] = [
  {
    value: "grid",
    label: "Grid",
    preview: (
      <div className="grid w-full grid-cols-2 gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`h-5 ${block}`} />
        ))}
      </div>
    ),
  },
  {
    value: "column",
    label: "Column",
    preview: (
      <div className="flex w-full flex-col gap-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`h-4 w-4 shrink-0 ${block}`} />
            <div className="h-1.5 flex-1 rounded bg-[#a3f0c4]" />
          </div>
        ))}
      </div>
    ),
  },
  {
    value: "row",
    label: "Row",
    preview: (
      // Third card is cut off to hint at the "next card peeking" behavior
      <div className="flex w-full gap-1.5 overflow-hidden">
        <div className={`h-10 w-12 shrink-0 ${block}`} />
        <div className={`h-10 w-12 shrink-0 ${block}`} />
        <div className={`h-10 w-12 shrink-0 ${block}`} />
      </div>
    ),
  },
];

export function LayoutPicker({
  value,
  updateSmartUpsell,
}: LayoutPickerPropTypes) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-900">Layout</p>
      <p className="mb-3 text-sm text-gray-500">
        Choose how suggestions look at checkout
      </p>

      <div
        role="radiogroup"
        aria-label="Upsell layout"
        className="grid grid-cols-3 gap-3"
      >
        {OPTIONS.map((option) => {
          const selected = option.value === value;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                updateSmartUpsell((prev) => ({
                  ...prev,
                  layout: option.value,
                }));
              }}
              className={[
                "cursor-pointer flex flex-col items-center gap-3 rounded-lg border p-3 text-sm font-medium transition",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a3f0c4] focus-visible:ring-offset-2",
                selected
                  ? "border-gray-900 bg-white text-gray-900 ring-2 ring-[#b5f0cb]"
                  : "border-gray-200 bg-white text-gray-700 hover:border-gray-300",
              ].join(" ")}
            >
              <div className="flex h-12 w-full items-center">
                {option.preview}
              </div>
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
