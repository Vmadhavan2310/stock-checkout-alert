import { RecommendedProduct } from "../product_recommendations";

export function SingleProductUpsell({
  product,
  loading,
  onAdd,
}: {
  product: RecommendedProduct;
  loading: boolean;
  onAdd: (variantId: string, productTitle: string, productId: string) => void;
}) {
  const variantId = product.variants.edges[0]?.node.id;
  const productTitle = product.title;
  const productId = product.id;
console.log(product)
  return (
    <s-box
      background="transparent"
      border="base"
      padding="base"
      borderRadius="base"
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
          <s-text>{product.title}</s-text>
          <s-text>Ice</s-text>
          </s-stack>
        </s-grid-item>

        <s-grid-item>
          {product.availableForSale ? (
            <s-button
              variant="primary"
              loading={loading}
              onClick={() => variantId && onAdd(variantId, productTitle, productId)}
            >
              Add
            </s-button>
          ) : (
            <s-button disabled={true}>Sold</s-button>
          )}
        </s-grid-item>
      </s-grid>
    </s-box>
  );
}
