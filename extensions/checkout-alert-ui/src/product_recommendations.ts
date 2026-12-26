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

export type CartLine = (typeof shopify.lines.value)[number];

export type SoldOutItem = {
  variantId: string;
  productId: string;
  title: string;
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

type Money = { amount: string; currencyCode: string };

type StorefrontVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
  compareAtPrice: Money | null;
};

type StorefrontImage = { url: string } | null;

type ManualVariantNode = StorefrontVariant & {
  image: StorefrontImage;
  product: { id: string; title: string; featuredImage: StorefrontImage };
};

type RecommendationNode = {
  id: string;
  title: string;
  availableForSale: boolean;
  featuredImage: StorefrontImage;
  variants: { nodes: StorefrontVariant[] };
};

const VARIANT_FIELDS = `
  id
  title
  availableForSale
  price {
    amount
    currencyCode
  }
  compareAtPrice {
    amount
    currencyCode
  }
`;

// The country decides the currency and the market's prices. Without one,
// Shopify uses the store's default.
const RECOMMENDATIONS_QUERY = `
  query Recommendations(
    $productId: ID!
    $intent: ProductRecommendationIntent!
    $country: CountryCode
  ) @inContext(country: $country) {
    productRecommendations(productId: $productId, intent: $intent) {
      id
      title
      availableForSale
      featuredImage {
        url
      }
      variants(first: 1) {
        nodes {
          ${VARIANT_FIELDS}
        }
      }
    }
  }
`;

const MANUAL_PRODUCTS_QUERY = `
  query ManualProducts($ids: [ID!]!, $country: CountryCode)
  @inContext(country: $country) {
    nodes(ids: $ids) {
      ... on ProductVariant {
        ${VARIANT_FIELDS}
        image {
          url
        }
        product {
          id
          title
          featuredImage {
            url
          }
        }
      }
    }
  }
`;

const MAX_NODE_IDS = 250; // Shopify's limit for one query

const formatMoney = ({ amount, currencyCode }: Money) =>
  shopify.i18n.formatCurrency(Number(amount), { currency: currencyCode });

function toRecommendedProduct(
  product: { id: string; title: string; availableForSale: boolean },
  variant: StorefrontVariant,
  image: StorefrontImage,
): RecommendedProduct {
  const { price, compareAtPrice } = variant;
  // Only a genuine reduction counts as a compare-at price
  const onSale =
    compareAtPrice !== null &&
    Number(compareAtPrice.amount) > Number(price.amount);

  return {
    id: product.id,
    title: product.title,
    availableForSale: product.availableForSale,
    images: { edges: image ? [{ node: { url: image.url } }] : [] },
    variants: {
      edges: [
        {
          node: {
            id: variant.id,
            title: variant.title,
            price: formatMoney(price),
            compare_at_price: onSale ? formatMoney(compareAtPrice) : 0,
          },
        },
      ],
    },
  };
}

/**
 * The merchant's picks with their current price and availability. The saved
 * copies can be out of date. Variants the buyer can't get aren't returned by
 * Shopify, so they are left out. Throws if Shopify can't be reached.
 */
async function fetchManualProducts(
  query: typeof shopify.query,
  manualProducts: ManualUpsellProduct[],
  country: string | undefined,
): Promise<RecommendedProduct[]> {
  const ids = manualProducts
    .map(({ variantId }) => variantId)
    .filter(Boolean)
    .slice(0, MAX_NODE_IDS);
  if (!ids.length) return [];

  const { data, errors } = await query<{
    nodes: (ManualVariantNode | null)[];
  }>(MANUAL_PRODUCTS_QUERY, { variables: { ids, country } });
  if (!data?.nodes) {
    throw new Error(errors?.[0]?.message ?? "Shopify returned no products");
  }

  // Shopify keeps the order of the IDs, which is the merchant's order
  return data.nodes.flatMap((variant) =>
    variant?.product
      ? [
          toRecommendedProduct(
            {
              id: variant.product.id,
              title: variant.product.title,
              availableForSale: variant.availableForSale,
            },
            variant,
            variant.image ?? variant.product.featuredImage,
          ),
        ]
      : [],
  );
}

const fetchRecommendationsByIntent = async (
  query: typeof shopify.query,
  productId: string,
  intent: "RELATED" | "COMPLEMENTARY",
  country: string | undefined,
): Promise<RecommendedProduct[]> => {
  try {
    const { data } = await query<{
      productRecommendations: RecommendationNode[] | null;
    }>(RECOMMENDATIONS_QUERY, { variables: { productId, intent, country } });

    return (data?.productRecommendations ?? []).flatMap((product) => {
      const variant = product.variants.nodes[0];
      return variant
        ? [toRecommendedProduct(product, variant, product.featuredImage)]
        : [];
    });
  } catch (error) {
    console.error(`${intent} recommendations failed:`, error);
    return [];
  }
};

export async function fetchProductRecommendations(
  query: typeof shopify.query,
  soldOutItem: SoldOutItem | null,
  options: UpsellOptions,
  country: string | undefined,
): Promise<EnrichedRecommendedProduct> {
  const {
    source,
    fallbackToRelated,
    manualProducts,
    hideUnavailable,
    maxProducts,
  } = options;

  const replacedProduct: ReplacedProductInfo | null = soldOutItem
    ? { replacedId: soldOutItem.productId, replacedTitle: soldOutItem.title }
    : null;

  let recommendationType: RecommendationType = source;
  let products: RecommendedProduct[] = [];

  if (source === "manual") {
    products = await fetchManualProducts(query, manualProducts, country);
  } else if (soldOutItem) {
    const { productId } = soldOutItem;
    products = await fetchRecommendationsByIntent(
      query,
      productId,
      source === "complementary" ? "COMPLEMENTARY" : "RELATED",
      country,
    );

    if (source === "complementary" && fallbackToRelated && !products.length) {
      products = await fetchRecommendationsByIntent(
        query,
        productId,
        "RELATED",
        country,
      );
      recommendationType = "related";
    }
  }

  return {
    recommended: products
      .filter((product) => !hideUnavailable || product.availableForSale)
      .slice(0, Math.max(0, maxProducts)),
    replacedProduct,
    recommendationType,
  };
}
