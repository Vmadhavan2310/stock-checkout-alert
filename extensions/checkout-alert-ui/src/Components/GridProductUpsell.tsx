import { RecommendedProduct } from "../product_recommendations";
import { clampLines } from "../utils/text";

export function GridProductUpsell({
  product,
  charsPerLine,
  loading,
  onAdd,
}: {
  product: RecommendedProduct;
  charsPerLine: number;
  loading: boolean;
  onAdd: (variantId: string, productTitle: string, productId?: string) => void;
}) {
  const variant = product.variants.edges?.[0]?.node;
  const variantTitle = variant?.title ?? "";
  const price = variant?.price;
  const compareAt = variant?.compare_at_price;

  const showVariant =
    variantTitle !== "" &&
    variantTitle.toLowerCase() !== "default title" &&
    variantTitle.toLowerCase() !== product.title.toLowerCase();

  const onSale = Boolean(compareAt);
  const available = product.availableForSale && Boolean(variant);

  return (
    <s-box border="base" borderRadius="base" padding="small">
      <s-stack gap="small">
        <s-stack alignItems="center">
          <s-box inlineSize="96px">
            <s-image
              src={product.images?.edges?.[0]?.node?.url}
              alt={product.title}
              aspectRatio="1/1"
              objectFit="cover"
              inlineSize="fill"
              borderRadius="base"
            />
          </s-box>
        </s-stack>

        {/* Reserved height keeps the Add buttons aligned */}
        <s-box minBlockSize="80px">
          <s-stack gap="small-500" justifyContent="center" alignItems="center">
            <s-stack justifyContent="center" alignContent="center">
              <s-paragraph textAlign="center">  {clampLines(product.title, charsPerLine, 2)}</s-paragraph>{" "}
            </s-stack>
            {showVariant && (
              <s-text type="small" color="subdued">
                    {clampLines(variantTitle, charsPerLine)}
              </s-text>
            )}
            <s-stack direction="inline" gap="small-200" justifyContent="center" alignContent="center">
              <s-paragraph textAlign="center">
              <s-text type="strong" tone={onSale ? "success" : "auto"}>
                {price}
              </s-text>
              </s-paragraph>
              {onSale && (
                <s-text type="redundant" color="subdued">
                  {compareAt}
                </s-text>
              )}
            </s-stack>
          </s-stack>
        </s-box>

        <s-button
          variant="primary"
          inlineSize="fill"
          loading={loading}
          disabled={!available}
          accessibilityLabel={
            shopify.i18n.translate(available ? "addProduct" : "productSoldOut", {
              product: product.title,
            })
          }
          onClick={() =>
            variant && onAdd(variant.id, product.title, product.id)
          }
        >
          {shopify.i18n.translate(available ? "add" : "soldOut")}
        </s-button>
      </s-stack>
    </s-box>
  );
}
