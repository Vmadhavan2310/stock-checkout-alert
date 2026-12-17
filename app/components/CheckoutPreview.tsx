import { StockAlertType } from "app/routes/app._index";

interface CheckoutPreviewPropsType {
  stockAlert: StockAlertType;
}

export default function CheckoutPreview({stockAlert}: CheckoutPreviewPropsType) {
  const getLowStockMessage = (message:string = "Only {{qty}} left in stock", quantity: number = 5) => {
  return message.replace(/\{\{\s*qty\s*\}\}/gi, String(quantity)) || "Only 5 left in stock";
};
  return (
    <div className="mx-auto w-full rounded-xl bg-[#e7e2d4] p-3 font-[raleway] text-[#111111] sm:p-6">
      <h6 className="w-max text-xs font-semibold">
        <span className="mr-[5px] inline-block h-[10px] w-[10px] rounded-full bg-[#1f3a2e]" />
         Checkout preview
      </h6>
      <div className="my-4 flex flex-col gap-4">
        <div className="bg-white">
          <s-box padding="base" borderRadius="base" borderStyle="solid">
            <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="base">
              <s-thumbnail alt="Canvas tote bag" src="https://cdn.shopify.com/static/sample-images/garnished.jpeg" />
              <s-stack>
                <s-heading>Canvas tote bag</s-heading>
                <h4 className="text-[#8c6709]">{getLowStockMessage(stockAlert.lowStockMessage)}</h4>
              </s-stack>
              <s-text>$32.00</s-text>
            </s-grid>
          </s-box>
        </div>
        <div className="bg-white">
          <s-box padding="base" borderRadius="base" borderStyle="solid">
            <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="base">
              <s-thumbnail alt="Teapot" src="https://cdn.shopify.com/static/sample-images/teapot.jpg" />
              <s-stack>
                <s-heading>Teapots</s-heading>
                <s-stack direction="inline" gap="base" alignItems="center">
                  <h4 className="text-red-600">Item out of stock</h4>
                  {stockAlert.allowRemove && <s-button variant="primary">Remove</s-button>}
                </s-stack>
              </s-stack>
              <s-text>$35.00</s-text>
            </s-grid>
          </s-box>
        </div>
      </div>
    </div>
  );
}