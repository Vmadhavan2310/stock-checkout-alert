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

  const displayProducts = manualProducts.length
    ? manualProducts.slice(0, maxProducts)
    : availableProducts;

  return (
    <div className="mx-auto my-4 w-full rounded-xl bg-[#12161c] p-3 text-white sm:p-6">
      <div className="flex justify-between">
        <h3 className="text-base font-bold text-white">{title}</h3>
        {smartUpsell.arrowPosition === "top" && (
          <div className="flex items-center">
            <ChevronLeft className="h-4 w-4" />
            1/2
            <ChevronRight className="h-4 w-4" />
          </div>
        )}
      </div>
      <ul className="mt-4 flex flex-col gap-4">
        {displayProducts.map((product, index) => (
          <li
            key={
              "variantId" in product
                ? product.variantId || `${product.productId}-${index}`
                : `${product.productTitle}-${index}`
            }
            className="bg-[#1d232c]"
          >
            <s-box padding="base" borderRadius="base" borderStyle="solid">
              <s-grid
                gridTemplateColumns="auto minmax(0, 1fr) auto"
                gap="base"
                alignItems="center"
              >
                <s-thumbnail
                  alt={product.productTitle}
                  src={product?.image || fallbackImage}
                />
                <div>
                  <h4 className="font-bold text-white">
                    {product.productTitle}
                  </h4>
                  <h6 className="text-[#808080]">{product.variantTitle}</h6>
                  <h6 className="text-[#808080]">{product.price}</h6>
                </div>
                <button
                  type="button"
                  aria-hidden="true"
                  tabIndex={-1}
                  className="rounded-sm bg-[#a3f0c4] px-4 py-2 font-bold text-[#0b2e20]"
                >
                  Add
                </button>
              </s-grid>
            </s-box>
          </li>
        ))}
      </ul>
      {smartUpsell.arrowPosition === "bottom" && (
        <div className="flex items-center justify-center pt-4">
          <ChevronLeft className="h-4 w-4" />
          1/2
          <ChevronRight className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}
