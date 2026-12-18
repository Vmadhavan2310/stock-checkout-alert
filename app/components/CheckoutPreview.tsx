import type { PreviewProduct, StockAlertType } from "app/routes/app._index";

interface CheckoutPreviewPropsType {
  stockAlert: StockAlertType;
  previewProducts: PreviewProduct[];
}

const fallbackProducts = [
  {
    id: "1",
    title: "Canvas tote bag",
    image: "https://cdn.shopify.com/static/sample-images/garnished.jpeg",
    price: "$32.00",
    status: "low-stock",
  },
  {
    id: "2",
    title: "Teapots",
    image: "https://cdn.shopify.com/static/sample-images/teapot.jpg",
    price: "$35.00",
    status: "out-of-stock",
  },
];

export default function CheckoutPreview({
  stockAlert,
  previewProducts,
}: CheckoutPreviewPropsType) {
  const lowStockMessage = stockAlert.lowStockMessage.replace(
    /\{\{\s*qty\s*\}\}/gi,
    stockAlert.showExactQuantity ? String(5) : "",
  );
  const products = previewProducts.length ? previewProducts : fallbackProducts;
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
