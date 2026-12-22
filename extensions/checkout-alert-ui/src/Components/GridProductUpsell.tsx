import { RecommendedProduct } from "../product_recommendations";

export function GridProductUpsell({
  product,
  loading,
  onAdd,
}: {
  product: RecommendedProduct;
  loading: boolean;
  onAdd: (variantId: string, productTitle: string, productId?: string) => void;
}) {
  const variantId = product.variants.edges[0]?.node.id;
  const productTitle = product.title;
  const productId = product.id;

  return (
    <s-box
      background="transparent"
      border="base"
      padding="small"
      borderRadius="base"
    >
      <s-grid
        gridTemplateColumns="64px 1fr"
        alignItems="center"
        justifyContent="start"
        gap="small"
      >
        <s-grid-item>
          <s-image
            src={product.images?.edges[0]?.node?.url}
            alt={product.title}
            aspectRatio="1/1"
            objectFit="cover"
            borderRadius="base"
            border="base"
            borderStyle="solid"
            borderWidth="base"
          />
        </s-grid-item>

        <s-grid-item>
          <s-stack gap="small-500">
            <s-text>{product.title}</s-text>
            <s-text type="small">$90.00</s-text>
          </s-stack>
        </s-grid-item>
      </s-grid>
      <s-stack
        direction="inline"
        justifyContent="stretch"
        paddingBlockStart="base"
      >
        {product.availableForSale ? (
          <s-button
            inlineSize="fill"
            variant="primary"
            onClick={() => onAdd(variantId, productTitle, productId)}
            loading={loading}
          >
            Add
          </s-button>
        ) : (
          <s-button inlineSize="fill" variant="primary" disabled={true}>
            Sold
          </s-button>
        )}
      </s-stack>
    </s-box>
  );
}
