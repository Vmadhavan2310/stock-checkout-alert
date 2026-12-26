import { fallbackImage, fallbackProductsUpsell } from "app/constants";
import type { UpsellPreviewProps } from "app/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function UpsellPreview({
  smartUpsell,
  previewProducts,
}: UpsellPreviewProps) {
  const title = smartUpsell.title;
  const manualProducts = smartUpsell.manualProducts;
  const maxProducts = smartUpsell.maxProducts;
  const availableProducts = previewProducts.length
    ? previewProducts
    : fallbackProductsUpsell;

  const displayProducts = (
    smartUpsell.source === "manual" && manualProducts.length
      ? manualProducts
      : availableProducts
  ).slice(0, maxProducts);
  const isSingleProduct = displayProducts.length === 1;
  const visibleCount = smartUpsell.layout === "grid" ? 4 : 2;
  const stepCount =
    smartUpsell.layout === "grid"
      ? Math.ceil(displayProducts.length / visibleCount)
      : smartUpsell.layout === "column"
        ? Math.ceil(displayProducts.length / visibleCount)
        : displayProducts.length;
  const visibleProducts = displayProducts.slice(0, visibleCount);
  const canSlide = !isSingleProduct && stepCount > 1;
  const isGrid = smartUpsell.layout === "grid" && !isSingleProduct;

  return (
    <div className="mx-auto my-4 w-full rounded-xl bg-[#12161c] p-3 text-white sm:p-6">
      <div className="flex justify-between">
        <h3 className="text-base font-bold text-white">{title}</h3>
        {canSlide && smartUpsell.arrowPosition === "top" && (
          <div className="flex items-center">
            <ChevronLeft className="h-4 w-4" />
            1/{stepCount}
            <ChevronRight className="h-4 w-4" />
          </div>
        )}
      </div>
      <ul
        className={[
          "mt-4",
          isGrid
            ? "grid grid-cols-2 gap-3"
            : smartUpsell.layout === "row" && !isSingleProduct
              ? "flex gap-3 overflow-hidden"
              : "flex flex-col gap-3",
        ].join(" ")}
      >
        {visibleProducts.map((product, index) => {
          const compact = !isGrid;
          const variantTitle = product.variantTitle ?? "";
          const showVariant =
            variantTitle !== "" &&
            variantTitle.toLowerCase() !== "default title" &&
            variantTitle.toLowerCase() !== product.productTitle.toLowerCase();

          return (
            <li
              key={
                "variantId" in product
                  ? product.variantId || `${product.productId}-${index}`
                  : `${product.productTitle}-${index}`
              }
              className={[
                "min-w-0 rounded-lg bg-[#1d232c] p-3",
                smartUpsell.layout === "row" && !isSingleProduct
                  ? "w-[90%] md:w-[80%] shrink-0"
                  : "",
              ].join(" ")}
            >
              <div
                className={
                  compact
                    ? "flex items-center gap-3"
                    : "flex h-full flex-col items-center gap-3 text-center"
                }
              >
                <img
                  alt={product.productTitle}
                  src={product.image || fallbackImage}
                  className={
                    compact
                      ? "h-16 w-16 shrink-0 rounded object-cover"
                      : "h-24 w-24 rounded object-cover"
                  }
                />
                <div
                  className={
                    compact
                      ? "min-w-0 flex-1"
                      : "flex w-full min-w-0 flex-1 flex-col items-center gap-1"
                  }
                >
                  <div className={compact ? "" : "w-full"}>
                    <h4
                      title={product.productTitle}
                      className={[
                        "font-bold text-white",
                        compact ? "truncate" : "line-clamp-2 break-words",
                      ].join(" ")}
                    >
                      {product.productTitle}
                    </h4>
                    {showVariant && (
                      <h6 className="truncate text-[#808080]">
                        {product.variantTitle}
                      </h6>
                    )}
                  </div>
                  <h6 className="text-[#a3f0c4]">{product.price}</h6>
                  {!compact && (
                    <button
                      type="button"
                      aria-hidden="true"
                      tabIndex={-1}
                      className="mt-auto w-full rounded-sm bg-[#a3f0c4] px-3 py-2 font-bold text-[#0b2e20]"
                    >
                      Add
                    </button>
                  )}
                </div>
                {compact && (
                  <button
                    type="button"
                    aria-hidden="true"
                    tabIndex={-1}
                    className="shrink-0 rounded-sm bg-[#a3f0c4] px-4 py-2 font-bold text-[#0b2e20]"
                  >
                    Add
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {canSlide && smartUpsell.arrowPosition === "bottom" && (
        <div className="flex items-center justify-center pt-4">
          <ChevronLeft className="h-4 w-4" />
          1/{stepCount}
          <ChevronRight className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
