import type { StockAlertType } from "app/routes/app._index";

interface CheckoutPreviewPropsType {
  stockAlert: StockAlertType;
}

const getLowStockMessage = (
  message = "Only {{qty}} left in stock",
  quantity = 5,
) =>
  message.replace(/\{\{\s*(?:qty|quantity)\s*\}\}/gi, String(quantity)) ||
  "Only 5 left in stock";

export default function CheckoutPreview({
  stockAlert,
}: CheckoutPreviewPropsType) {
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
        <li className="bg-white">
          <s-box padding="base" borderRadius="base" borderStyle="solid">
            <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="base">
              <s-thumbnail
                alt="Canvas tote bag"
                src="https://cdn.shopify.com/static/sample-images/garnished.jpeg"
              />
              <s-stack>
                <s-heading>Canvas tote bag</s-heading>
                <p className="text-[#8c6709]">
                  {getLowStockMessage(stockAlert.lowStockMessage)}
                </p>
              </s-stack>
              <s-text>$32.00</s-text>
            </s-grid>
          </s-box>
        </li>
        <li className="bg-white">
          <s-box padding="base" borderRadius="base" borderStyle="solid">
            <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="base">
              <s-thumbnail
                alt="Teapot"
                src="https://cdn.shopify.com/static/sample-images/teapot.jpg"
              />
              <s-stack>
                <s-heading>Teapots</s-heading>
                <s-stack direction="inline" gap="base" alignItems="center">
                  <p className="text-red-600">Item out of stock</p>
                  {stockAlert.allowRemove && (
                    <span
                      aria-hidden="true"
                      ref={(element) => element?.setAttribute("inert", "")}
                    >
                      <s-button variant="primary">Remove</s-button>
                    </span>
                  )}
                </s-stack>
              </s-stack>
              <s-text>$35.00</s-text>
            </s-grid>
          </s-box>
        </li>
      </ul>
    </div>
  );
}
