import { RecommendedProduct } from "../product_recommendations";
import { clampLines } from "../utils/text";

export function RowProductUpsell({
  product,
  charsPerLine,
  loading,
  onAdd,
}: {
  product: RecommendedProduct;
  charsPerLine: number;
  loading: boolean;
  onAdd: (variantId: string, productTitle?: string, productId?: string) => void;
}) {
  const variantId = product.variants.edges[0]?.node.id;
  const productTitle = product.title;
  const productId = product.id;
  const variantTitle = product.variants?.edges?.[0]?.node?.title;
  const price = product.variants.edges?.[0]?.node?.price;
  const compare_at_price = product.variants.edges?.[0]?.node?.compare_at_price;

  const showVariant =
    variantTitle.toLowerCase() !== "Default Title".toLowerCase() &&
    variantTitle.toLowerCase() !== productTitle.toLowerCase();

  return (
    <s-box
      background="transparent"
      border="base"
      padding="base"
      borderRadius="base"
      minBlockSize="108px"
    >
      <s-grid
        gridTemplateColumns="auto minmax(0, 1fr) auto"
        gap="base"
        alignItems="center"
        justifyContent="start"
      >
        <s-grid-item>
          <s-product-thumbnail
            src={product.images?.edges[0]?.node?.url}
            alt={productTitle}
          />
        </s-grid-item>

        <s-grid-item overflow="hidden">
          <s-stack gap="small-500">
            <s-text>{clampLines(product.title, charsPerLine, 2)}</s-text>
            {showVariant && (
              <s-text tone="info" type="small" color="subdued">
                {clampLines(variantTitle, charsPerLine)}
              </s-text>
            )}
          </s-stack>

          <s-stack
            direction="inline"
            alignItems="center"
            gap="small-200"
            paddingBlock="small-500"
          >
            <s-text type="strong" tone={compare_at_price ? "success" : "auto"}>
              {price}
            </s-text>
            {compare_at_price && compare_at_price !== "0" ? (
              <s-text type="redundant" color="subdued">
                {compare_at_price}
              </s-text>
            ) : null}
          </s-stack>
        </s-grid-item>

        {product.availableForSale ? (
          <s-grid-item>
            <s-button
              variant="primary"
              accessibilityLabel={shopify.i18n.translate("addProduct", {
                product: productTitle,
              })}
              loading={loading}
              onClick={() =>
                variantId && onAdd(variantId, productTitle, productId)
              }
            >
              {shopify.i18n.translate("add")}
            </s-button>
          </s-grid-item>
        ) : (
          <s-grid-item>
            <s-button disabled={true}>
              {shopify.i18n.translate("soldOut")}
            </s-button>
          </s-grid-item>
        )}
      </s-grid>
    </s-box>
  );
}
