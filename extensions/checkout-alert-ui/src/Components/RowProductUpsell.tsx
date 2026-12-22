import { RecommendedProduct } from "../product_recommendations";

export function RowProductUpsell({
  product,
  loading,
  onAdd,
}: {
  product: RecommendedProduct;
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

  const truncate = (text: string, max: number) =>
    text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

  return (
    <s-box
      background="transparent"
      border="base"
      padding="base"
      borderRadius="base"
      minBlockSize="108px"
    >
      <s-grid
        gridTemplateColumns="auto 1fr auto"
        gap="base"
        alignItems="center"
        justifyContent="start"
      >
        <s-grid-item>
          <s-product-thumbnail src={product.images?.edges[0]?.node?.url} />
        </s-grid-item>

        <s-grid-item>
          <s-stack gap="small-500">
            <s-text>{truncate(product.title, 36)}</s-text>
            {showVariant && (
              <s-text tone="info" type="small" color="subdued">
                {truncate(variantTitle, 20)}
              </s-text>
            )}
          </s-stack>

          <s-grid
            gridTemplateColumns="auto auto"
            justifyContent="start"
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
          </s-grid>
        </s-grid-item>

        {product.availableForSale ? (
          <s-grid-item>
            <s-button
              variant="primary"
              loading={loading}
              onClick={() =>
                variantId && onAdd(variantId, productTitle, productId)
              }
            >
              Add
            </s-button>
          </s-grid-item>
        ) : (
          <s-grid-item>
            <s-button disabled={true}>Sold</s-button>
          </s-grid-item>
        )}
      </s-grid>
    </s-box>
  );
}
