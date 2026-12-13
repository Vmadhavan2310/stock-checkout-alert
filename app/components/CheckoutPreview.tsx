export default function CheckoutPreview() {
  return (
    <div className="mx-auto w-full max-w-[460px] bg-[#e7e2d4] p-3 font-[raleway] text-[#111111] sm:p-6">
      <h6 className="w-max text-xs font-semibold">
        <span className="mr-[5px] inline-block h-[10px] w-[10px] rounded-full bg-[#1f3a2e]" />
        Live checkout preview
      </h6>
      <div className="my-4 flex flex-col gap-4">
        <div className="bg-white">
          <s-box padding="base" borderRadius="base" borderStyle="solid">
            <s-grid gridTemplateColumns="auto minmax(0, 1fr) auto" gap="base">
              <s-thumbnail alt="Canvas tote bag" src="https://cdn.shopify.com/static/sample-images/garnished.jpeg" />
              <s-stack>
                <s-heading>Canvas tote bag</s-heading>
                <s-text>Only 3 left in stock</s-text>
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
                  <s-text>Item out of stock</s-text>
                  <s-button variant="primary">Remove</s-button>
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