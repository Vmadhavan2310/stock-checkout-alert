import { useState } from "react";
import { ManualUpsellProductType } from "app/routes/app._index";

type ProductListItemProps = {
  product: ManualUpsellProductType;
  index: number;
  handleRemove: (id: string) => void;
  onDragStart: (index: number) => void;
  onDragEnter: (index: number) => void;
  onDragEnd: () => void;
  isDragging?: boolean;
};

export function ProductListItem({
  product,
  index,
  handleRemove,
  onDragStart,
  onDragEnter,
  onDragEnd,
  isDragging,
}: ProductListItemProps) {
  // Only allow dragging when grabbing the 6-dot handle
  const [canDrag, setCanDrag] = useState(false);

  return (
    <div
      draggable={canDrag}
      onDragStart={() => onDragStart(index)}
      onDragEnter={() => onDragEnter(index)}
      onDragOver={(e) => e.preventDefault()} // Required to allow drop
      onDragEnd={() => {
        setCanDrag(false);
        onDragEnd();
      }}
      className={`flex items-center justify-between gap-3 rounded-2xl border bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition ${
        isDragging
          ? "border-blue-400 opacity-50"
          : "border-gray-200/90 hover:border-gray-300"
      }`}
    >
      {/* Left Side: Drag Handle + Thumbnail + Product Info */}
      <div className="flex min-w-0 items-center gap-3.5">
        {/* 6-Dot Drag Handle */}
        <button
          type="button"
          aria-label="Reorder product"
          onMouseDown={() => setCanDrag(true)}
          onMouseUp={() => setCanDrag(false)}
          className="cursor-grab text-gray-400 hover:text-gray-600 active:cursor-grabbing"
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="5.5" cy="3" r="1.15" />
            <circle cx="10.5" cy="3" r="1.15" />
            <circle cx="5.5" cy="8" r="1.15" />
            <circle cx="10.5" cy="8" r="1.15" />
            <circle cx="5.5" cy="13" r="1.15" />
            <circle cx="10.5" cy="13" r="1.15" />
          </svg>
        </button>

        {/* Image Placeholder Box */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3F4F6] text-gray-400">
          <s-thumbnail src={product.image ?? ""} alt={product.productTitle} />
        </div>

        {/* Title & Price/Stock */}
        <div className="min-w-0">
          <h4 className="truncate text-[15px] font-semibold text-gray-900">
            {product.productTitle}
          </h4>
          <p className="mt-0.5 truncate text-[13px] text-gray-500">
            {product.variantTitle} <span className="mx-1">•</span> {product.inventory} Qty
          </p>
        </div>
      </div>

      {/* Right Side: Status Pill + Remove Button */}
      <div className="flex shrink-0 items-center gap-3">
        {product.isAvailable ? (
          <span className="rounded-lg bg-[#E6F6EC] px-3 py-1 text-[13px] font-medium text-[#18794E]">
            Available
          </span>
        ) : (
          <span className="rounded-lg bg-[#FDF3D7] px-3 py-1 text-[13px] font-medium text-[#946300]">
            Sold out
          </span>
        )}

        <button
          type="button"
          aria-label={`Remove ${product.productTitle}`}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
          onClick={() => handleRemove(product.variantId)}
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18 18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
