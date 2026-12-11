export type RecommendedProduct = {
  id: string;
  title: string;
  availableForSale?: boolean;
  images: { edges: { node: { url: string } }[] };
  variants: { edges: { node: { id: string } }[] };
};

const RECOMMENDATIONS_QUERY = `
  query Recommendations($productId: ID!) {
    productRecommendations(productId: $productId, intent: RELATED) {
      id
      title
      availableForSale
      images(first: 1) {
        edges { node { url } }
      }
      variants(first: 1) {
        edges { node { id } }
      }
    }
  }
`;

const MAX_RECOMMENDATIONS = 4;

export async function fetchProductRecommendations(
  query: typeof shopify.query,
  productList: string[],
): Promise<RecommendedProduct[]> {
  const productId = productList?.[0];
  if (!productId) return [];

  try {
    const resp: any = await query(RECOMMENDATIONS_QUERY, {
      variables: { productId },
    });

    const products: RecommendedProduct[] =
      resp?.data?.productRecommendations ?? [];

    return products
      .filter((p) => p.availableForSale !== false && p.variants?.edges?.[0])
      .slice(0, MAX_RECOMMENDATIONS);
  } catch {
    return [];
  }
}