export type ManualUpsellProduct = {
  productId: string;
  productTitle: string;
  hasOnlyDefaultVariant?: boolean;
  image: string | null;
  variantId: string;
  variantTitle?: string;
  isAvailable: boolean;
  inventory: number;
  price: number | string;
  compare_at_price?: number | string;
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
  hasOnlyDefaultVariant?: boolean;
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
        title: string;
        price: string;
        compare_at_price: string | number;
      };
    }[];
  };
};

export type RecommendationType = "manual" | "complementary" | "related";

export interface ReplacedProductInfo {
  replacedId: string;
  replacedTitle: string;
}

export type EnrichedRecommendedProduct = {
  recommended: RecommendedProduct[];
  replacedProduct: ReplacedProductInfo | null;
  recommendationType: RecommendationType;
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
            title
              price {
              amount
              currencyCode
            }
            compareAtPrice {
              amount
              currencyCode
            }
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
): Promise<EnrichedRecommendedProduct> {
  const {
    source,
    fallbackToRelated,
    manualProducts,
    hideUnavailable,
    maxProducts,
  } = options;
  const {
    lines: { value: cartLines },
  } = shopify;

  const productId = productList?.[0];

  const zeroStockProduct = productId
    ? cartLines.find((line) => line.merchandise.product.id === productId)
    : undefined;

  const replacedProduct: ReplacedProductInfo | null = zeroStockProduct
    ? {
        replacedId: zeroStockProduct.merchandise.product.id,
        replacedTitle: zeroStockProduct.merchandise.title,
      }
    : null;

  let recommendationType: RecommendationType = source;

  // Manual products
  if (source === "manual") {
    const recommended = manualProducts
      .filter((product) => !hideUnavailable || product.isAvailable)
      .slice(0, maxProducts)
      .map((product) => ({
        id: product.productId,
        title: product.productTitle,
        availableForSale: product.isAvailable,
        hasOnlyDefaultVariant: product.hasOnlyDefaultVariant,
        price: product.price,
        compare_at_price: product.compare_at_price ?? 0,
        images: {
          edges: product.image ? [{ node: { url: product.image } }] : [],
        },
        variants: {
          edges: [
            {
              node: {
                id: product.variantId,
                title: product.variantTitle ?? "Default Title",
                price: String(product.price),
                compare_at_price: product?.compare_at_price ?? 0,
              },
            },
          ],
        },
      }));

    return {
      recommended,
      replacedProduct,
      recommendationType,
    };
  }

  if (!productId) {
    return {
      recommended: [],
      replacedProduct: null,
      recommendationType,
    };
  }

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
    products = await fetchRecommendationsByIntent(query, productId, "RELATED");
    recommendationType = "related";
  }

  // Filter unavailable products and products without variants
  const recommended = products
    .filter((product) => {
      const hasVariant = !!product.variants?.edges?.[0];

      const isAvailable =
        !hideUnavailable || product.availableForSale !== false;

      return hasVariant && isAvailable;
    })
    .slice(0, Math.max(0, maxProducts))
    .map((product: any) => {
      const variant = product.variants?.edges?.[0]?.node;

      const price = variant?.price?.amount ?? "0";
      const compareAtPrice = variant?.compareAtPrice?.amount ?? 0;

      return {
        id: product.id,
        title: product.title,
        availableForSale: product.availableForSale,

        hasOnlyDefaultVariant: variant?.title === "Default Title",

        images: product.images,

        price,
        compare_at_price: compareAtPrice,

        variants: {
          edges: variant
            ? [
                {
                  node: {
                    id: variant.id,
                    title: variant.title,
                    price: String(price),
                    compare_at_price: compareAtPrice,
                  },
                },
              ]
            : [],
        },
      };
    });
  return {
    recommended,
    replacedProduct,
    recommendationType,
  };
}
