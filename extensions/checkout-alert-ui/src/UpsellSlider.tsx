import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import {
  fetchProductRecommendations,
  type RecommendedProduct,
} from "./product_recommendations";
import { RowProductUpsell } from "./Components/RowProductUpsell";
import { SingleProductUpsell } from "./Components/SingleProductUpsell";
import { GridProductUpsell } from "./Components/GridProductUpsell";

const POLL_INTERVAL_MS = 2000;
const ZERO_PRODUCTS_KEY = "zeroProducts";

const PREV_ICON =
  "https://ik.imagekit.io/hs4gfzmpd/icons/left-arrow-icon-blue.svg";

const NEXT_ICON =
  "https://ik.imagekit.io/hs4gfzmpd/icons/right-arrow-button-svgrepo-com_0dUGO9bhy.svg";

type UpsellConfig = {
  enabled: boolean;
  title: string;
  maxProducts: number;
  source: "related" | "complementary" | "manual";
  fallbackToRelated: boolean;
  manualProducts: {
    productId: string;
    productTitle: string;
    image: string | null;
    variantId: string;
    variantTitle?: string;
    isAvailable: boolean;
    inventory: number;
    price: number | string;
  }[];
  hideUnavailable: boolean;
  removeAfterAdd: boolean;
};

const initialState: UpsellConfig = {
  enabled: true,
  title: "You might also like",
  maxProducts: 6,
  source: "complementary",
  fallbackToRelated: true,
  manualProducts: [],
  hideUnavailable: true,
  removeAfterAdd: true,
};

export default function extension() {
  render(<UpsellSlider />, document.body);
}

function UpsellSlider() {
  const { query, applyCartLinesChange, appMetafields } = shopify;

  const upsellConfigRef = useRef<UpsellConfig>(initialState);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loadingVariantId, setLoadingVariantId] = useState<string | null>(null);
  const [layout, setLayout] = useState<"column" | "row" | "grid">("grid");

  // Read upsell configuration from Shopify app metafields
  useEffect(() => {
    const updateConfig = () => {
      const entry = appMetafields.value.find(
        ({ target, metafield }) =>
          target.type === "shop" && metafield.key === "checkout_config",
      );

      try {
        const savedConfig = entry
          ? JSON.parse(String(entry.metafield.value))
          : {};

        upsellConfigRef.current = {
          ...initialState,
          ...savedConfig.upsell,
        };
      } catch (error) {
        console.error("Upsell config parsing failed:", error);
        upsellConfigRef.current = initialState;
      }
    };

    const unsubscribe = appMetafields.subscribe(updateConfig);

    updateConfig();

    return unsubscribe;
  }, [appMetafields]);

  const upsellConfig = upsellConfigRef.current;

  const total = products.length;
  const canSlide = total > 1;

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % total);

  const handlePrev = () =>
    setCurrentIndex((prev) => (prev - 1 + total) % total);

  // Add product to cart
  const handleATC = async (variantId: string) => {
    setLoadingVariantId(variantId);

    try {
      const result = await applyCartLinesChange({
        type: "addCartLine",
        merchandiseId: variantId,
        quantity: 1,
      });

      if (result.type === "success") {
        if (upsellConfigRef.current.removeAfterAdd) {
          setProducts((prev) => {
            const next = prev.filter(
              (p) => p.variants.edges[0]?.node.id !== variantId,
            );

            setCurrentIndex((idx) => (next.length ? idx % next.length : 0));

            return next;
          });
        }
      } else {
        console.error("Add to cart failed:", result.message);
      }
    } catch (error) {
      console.error("Add to cart failed:", error);
    } finally {
      setLoadingVariantId(null);
    }
  };

  // Poll storage and fetch recommendations
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function readStorage() {
      let loaded = false;

      try {
        const config = upsellConfigRef.current;

        if (!config.enabled) return;

        const zeroProductsList =
          (await shopify.storage.read<string[]>(ZERO_PRODUCTS_KEY)) ?? [];

        if (stopped) return;

        const recommended = await fetchProductRecommendations(
          query,
          zeroProductsList,
          {
            source: config.source,
            fallbackToRelated: config.fallbackToRelated,
            manualProducts: config.manualProducts,
            hideUnavailable: config.hideUnavailable,
            maxProducts: config.maxProducts,
          },
        );

        if (!stopped && recommended.length) {
          setProducts(recommended);
          loaded = true;
        }
      } catch (error) {
        console.error("Upsell recommendations failed:", error);
      } finally {
        if (!stopped && !loaded) {
          timer = setTimeout(readStorage, POLL_INTERVAL_MS);
        }
      }
    }

    void readStorage();

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  if (!upsellConfig.enabled || !total) return null;

  const visible =
    total > 1
      ? Array.from(
          { length: Math.min(total, layout === "grid" ? 4 : 2) },
          (_, i) => products[(currentIndex + i) % total],
        )
      : [products[0]];

  return (
    <s-stack gap="base" paddingBlock="large">
      <s-stack
        direction="inline"
        justifyContent="space-between"
        alignItems="center"
      >
        <s-heading>{upsellConfig.title}</s-heading>

        {canSlide && (
          <s-stack direction="inline" justifyContent="end" gap="base">
            <s-clickable onClick={handlePrev}>
              <s-box inlineSize="24px">
                <s-icon type="chevron-left" />
              </s-box>
            </s-clickable>

            <s-clickable onClick={handleNext}>
              <s-box inlineSize="24px">
                <s-icon type="chevron-right" />
              </s-box>
            </s-clickable>
          </s-stack>
        )}
      </s-stack>
      {visible.length === 1 ? (
        <SingleProductUpsell
          product={visible[0]}
          loading={loadingVariantId === visible[0].variants.edges[0]?.node.id}
          onAdd={handleATC}
        />
      ) : layout === "row" || layout === "column" ? (
        <s-scroll-box maxInlineSize="600px" overflow="hidden">
          <s-grid
            gridTemplateColumns={
              layout === "row" ? "repeat(2, minmax(300px, 1fr))" : "1fr"
            }
            gridTemplateRows={layout === "column" ? "auto" : "1fr"}
            gap="small"
            paddingBlock="base"
          >
            {visible.map((product) => (
              <RowProductUpsell
                key={product.id}
                product={product}
                loading={
                  loadingVariantId === product.variants.edges[0]?.node.id
                }
                onAdd={handleATC}
              />
            ))}
          </s-grid>
        </s-scroll-box>
      ) : (
        <s-scroll-box maxInlineSize="600px" overflow="hidden">
          <s-grid
            gridTemplateColumns="1fr 1fr"
            gridTemplateRows="1fr 1fr"
            gap="small"
            paddingBlock="base"
          >
            {visible.map((product) => (
              <GridProductUpsell
                key={product.id}
                product={product}
                loading={
                  loadingVariantId === product.variants.edges[0]?.node.id
                }
                onAdd={handleATC}
              />
            ))}
          </s-grid>
        </s-scroll-box>
        
      )}
    </s-stack>
  );
}
