import {
  fallbackImage,
  UpsellPreviewProduct,
  type SmartUpsellType,
} from "app/routes/app._index";

const fallbackProducts = [
  {
    productTitle: "Canvas tote bag",
    image: "https://cdn.shopify.com/static/sample-images/garnished.jpeg",
    variantTitle: "Default Title",
    price: "$29.99",
  },
  {
    productTitle: "Sleeveless",
    image: "https://cdn.shopify.com/static/sample-images/bath.jpeg",
    variantTitle: "Default Title",
    price: "$19.99",
  },
] as const;

interface UpsellPreviewProps {
  smartUpsell: SmartUpsellType;
  previewProducts: UpsellPreviewProduct[];
}

export default function UpsellPreview({
  smartUpsell,
  previewProducts,
}: UpsellPreviewProps) {
  const title = smartUpsell.title || "You might also like";
  const manualProducts = smartUpsell.manualProducts;
  const maxProducts = smartUpsell.maxProducts;
  const availableProducts = previewProducts.length
    ? previewProducts
    : fallbackProducts;

  const displayProducts = manualProducts.length
    ? manualProducts.slice(0, maxProducts)
    : availableProducts;

  return (
    <div className="mx-auto my-4 w-full rounded-xl bg-[#12161c] p-3 text-white sm:p-6">
      <h3 className="text-base font-bold text-white">{title}</h3>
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
    </div>
  );
}
