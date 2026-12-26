import { fallbackProductsCheckout } from "app/constants";
import type { CheckoutPreviewProps } from "app/types";
import { formatLowStockMessage } from "app/utils/low-stock-message";

export default function CheckoutPreview({
  stockAlert,
  previewProducts,
}: CheckoutPreviewProps) {
  const lowStockMessage = formatLowStockMessage(
    stockAlert.lowStockMessage,
    stockAlert.showExactQuantity ? 5 : null,
  );
  const products = previewProducts.length
    ? previewProducts
    : fallbackProductsCheckout;
  return (
    <div className="mx-auto w-full rounded-xl bg-[#e7e2d4] p-3 font-[raleway] text-[#111111] sm:p-6">
      <h2 className="w-max text-xs font-semibold">
        <span
          aria-hidden="true"
          className="mr-[5px] inline-block h-[10px] w-[10px] rounded-full bg-[#1f3a2e]"
        />
        Checkout preview
      </h2>
      <ul className="my-4 flex flex-col gap-4">
        {products.map((product) => (
          <li key={product.id} className="bg-white">
            <s-box padding="base" borderRadius="base" borderStyle="solid">
              <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="base">
                <s-thumbnail alt={product.title} src={product.image} />

                <s-stack>
                  <s-heading>{product.title}</s-heading>

                  {product.status === "low-stock" ? (
                    <p className="text-[#8c6709]">{lowStockMessage}</p>
                  ) : (
                    <s-stack direction="inline" gap="small" alignItems="center">
                      <div className={`${!stockAlert.allowRemove && "pt-1"}`}>
                        <s-badge tone="critical">Out of stock</s-badge>
                      </div>
                      {stockAlert.allowRemove && (
                        <span
                          aria-hidden="true"
                          ref={(element) => element?.setAttribute("inert", "")}
                        >
                          <s-button variant="primary">Remove</s-button>
                        </span>
                      )}
                    </s-stack>
                  )}
                </s-stack>

                <s-text>{product.price}</s-text>
              </s-grid>
            </s-box>
          </li>
        ))}
      </ul>
    </div>
  );
}
