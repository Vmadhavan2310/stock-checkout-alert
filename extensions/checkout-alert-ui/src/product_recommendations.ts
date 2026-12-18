
export type ManualUpsellProduct = {
  productId: string;
  productTitle: string;
  image: string | null;
  variantId: string;
  variantTitle?: string;
  isAvailable: boolean;
  inventory: number;
  price: number | string;
};

export type UpsellSource = "related" | "complementary" | "manual";

export type UpsellOptions = {
  source: UpsellSource;
  fallbackToRelated: boolean;
  manualProducts: ManualUpsellProduct[];
  hideUnavailable: boolean;
  maxProducts: number;
};

export type RecommendedProduct = {
  id: string;
  title: string;
  availableForSale?: boolean;
  images: {
    edges: {
      node: {
        url: string;
      };
    }[];
  };
  variants: {
    edges: {
      node: {
        id: string;
      };
    }[];
  };
};

const RECOMMENDATIONS_QUERY = `
  query Recommendations(
    $productId: ID!
    $intent: ProductRecommendationIntent!
  ) {
    productRecommendations(
      productId: $productId
      intent: $intent
    ) {
      id
      title
      availableForSale
      images(first: 1) {
        edges {
          node {
            url
          }
        }
      }
      variants(first: 1) {
        edges {
          node {
            id
          }
        }
      }
    }
  }
`;

const fetchRecommendationsByIntent = async (
  query: typeof shopify.query,
  productId: string,
  intent: "RELATED" | "COMPLEMENTARY",
): Promise<RecommendedProduct[]> => {
  try {
    const resp: any = await query(RECOMMENDATIONS_QUERY, {
      variables: {
        productId,
        intent,
      },
    });

    return resp?.data?.productRecommendations ?? [];
  } catch (error) {
    console.error(`${intent} recommendations failed:`, error);
    return [];
  }
};

export async function fetchProductRecommendations(
  query: typeof shopify.query,
  productList: string[],
  options: UpsellOptions,
): Promise<RecommendedProduct[]> {
  const {
    source,
    fallbackToRelated,
    manualProducts,
    hideUnavailable,
    maxProducts,
  } = options;

  // Manual products
  if (source === "manual") {
    return manualProducts
      .filter((product) => !hideUnavailable || product.isAvailable)
      .slice(0, maxProducts)
      .map((product) => ({
        id: product.productId,
        title: product.productTitle,
        availableForSale: product.isAvailable,
        images: {
          edges: product.image
            ? [{ node: { url: product.image } }]
            : [],
        },
        variants: {
          edges: [{ node: { id: product.variantId } }],
        },
      }));
  }

  const productId = productList?.[0];

  if (!productId) return [];

  // Fetch selected recommendation source
  let products = await fetchRecommendationsByIntent(
    query,
    productId,
    source === "complementary" ? "COMPLEMENTARY" : "RELATED",
  );

  // Fallback to related recommendations
  if (
    source === "complementary" &&
    fallbackToRelated &&
    products.length === 0
  ) {
    products = await fetchRecommendationsByIntent(
      query,
      productId,
      "RELATED",
    );
  }

  // Filter unavailable products and products without variants
  return products
    .filter((product) => {
      const hasVariant = !!product.variants?.edges?.[0];

      const isAvailable =
        !hideUnavailable || product.availableForSale !== false;

      return hasVariant && isAvailable;
    })
    .slice(0, Math.max(0, maxProducts));
}
