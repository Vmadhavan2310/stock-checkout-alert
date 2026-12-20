import { LayoutPickerPropTypes, UpsellLayout } from "app/types";
import { useState, type ReactNode } from "react";
import { ArrowUpFromLine, ArrowDownFromLine } from "lucide-react";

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
  smartUpsell,
  updateSmartUpsell,
}: LayoutPickerPropTypes) {
  return (
    <div>
      <div className="flex justify-between items-center">
        <div className="pb-4">
          <h4>Layout</h4>
          <p className="text-xs text-[#616161]">
            Choose how suggestions look at checkout
          </p>
        </div>
        <div className="flex border border border-xs rounded-sm border-gray-200" title="Arrow Position">
          <button
            className={`cursor-pointer py-1 px-2 ${smartUpsell.arrowPosition === "top" ? "bg-[#12161c]" : ""}`}
            onClick={() =>
              updateSmartUpsell((prev) => ({ ...prev, arrowPosition: "top" }))
            }
          >
            <ArrowUpFromLine
              size={18}
              color={
                smartUpsell.arrowPosition === "top" ? "#ffffff" : "#12161c"
              }
            />
          </button>

          <button
            className={`cursor-pointer py-1 px-2 ${smartUpsell.arrowPosition === "bottom" ? "bg-[#12161c]" : ""}`}
            onClick={() =>
              updateSmartUpsell((prev) => ({ ...prev, arrowPosition: "bottom" }))
            }
          >
            <ArrowDownFromLine
              size={18}
              color={
                smartUpsell.arrowPosition === "bottom" ? "#ffffff" : "#12161c"
              }
            />
          </button>
        </div>
      </div>
      <div
        role="radiogroup"
        aria-label="Upsell layout"
        className="grid grid-cols-3 gap-3"
      >
        {OPTIONS.map((option) => {
          const selected = option.value === smartUpsell.layout;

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
