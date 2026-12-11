import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";
import {
  fetchProductRecommendations,
  type RecommendedProduct,
} from "./product_recommendations";

const POLL_INTERVAL_MS = 2000;
const ZERO_PRODUCTS_KEY = "zeroProducts";
const PREV_ICON =
  "https://ik.imagekit.io/hs4gfzmpd/icons/left-arrow-icon-blue.svg";
const NEXT_ICON =
  "https://ik.imagekit.io/hs4gfzmpd/icons/right-arrow-button-svgrepo-com_0dUGO9bhy.svg";

export default function extension() {
  render(<UpsellSlider />, document.body);
}

function ProductCard({
  product,
  loading,
  onAdd,
}: {
  product: RecommendedProduct;
  loading: boolean;
  onAdd: (variantId: string) => void;
}) {
  const variantId = product.variants.edges[0]?.node.id;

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
          <s-text>{product.title}</s-text>
        </s-grid-item>

        <s-grid-item>
          <s-button
            variant="primary"
            loading={loading}
            onClick={() => variantId && onAdd(variantId)}
          >
            Add
          </s-button>
        </s-grid-item>
      </s-grid>
    </s-box>
  );
}

function UpsellSlider() {
  const { query, applyCartLinesChange } = shopify;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loadingVariantId, setLoadingVariantId] = useState<string | null>(null);

  const total = products.length;
  const canSlide = total > 2;

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % total);
  const handlePrev = () =>
    setCurrentIndex((prev) => (prev - 1 + total) % total);

  const handleATC = async (variantId: string) => {
    setLoadingVariantId(variantId);
    try {
      const result = await applyCartLinesChange({
        type: "addCartLine",
        merchandiseId: variantId,
        quantity: 1,
      });

      // Only remove the product if it was actually added to the cart
      if (result.type === "success") {
        setProducts((prev) => {
          const next = prev.filter(
            (p) => p.variants.edges[0]?.node.id !== variantId,
          );
          // Keep the slider index valid after the list shrinks
          setCurrentIndex((idx) => (next.length ? idx % next.length : 0));
          return next;
        });
      } else {
        console.error("Add to cart failed:", result.message);
      }
    } catch (error) {
      console.error("Add to cart failed:", error);
    } finally {
      setLoadingVariantId(null);
    }
  };
  // Poll storage until we have recommendations, then stop
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function readStorage() {
      let loaded = false;
      try {
        const zeroProductsList =
          await shopify.storage.read<string[]>(ZERO_PRODUCTS_KEY);

        if (!stopped && zeroProductsList?.length) {
          const recommended = await fetchProductRecommendations(
            query,
            zeroProductsList,
          );
          if (!stopped && recommended.length) {
            setProducts(recommended);
            loaded = true;
          }
        }
      } catch (error) {
        console.error("Storage read failed:", error);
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

  if (!total) return null;

  const visible =
    total > 1
      ? [products[currentIndex], products[(currentIndex + 1) % total]]
      : [products[0]];

  return (
    <s-stack gap="base" paddingBlock="large">
      <s-stack
        direction="inline"
        justifyContent="space-between"
        alignItems="center"
      >
        <s-heading>You might also like</s-heading>

        {canSlide && (
          <s-stack direction="inline" justifyContent="end" gap="base">
            <s-clickable onClick={handlePrev}>
              <s-box inlineSize="24px">
                <s-image src={PREV_ICON} alt="Previous product" />
              </s-box>
            </s-clickable>
            <s-clickable onClick={handleNext}>
              <s-box inlineSize="24px">
                <s-image src={NEXT_ICON} alt="Next product" />
              </s-box>
            </s-clickable>
          </s-stack>
        )}
      </s-stack>

      <s-scroll-box maxInlineSize="600px" overflow="hidden">
        <s-grid
          gridTemplateColumns="repeat(2, minmax(300px, 1fr))"
          gap="small"
          paddingBlock="base"
        >
          {visible.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              loading={loadingVariantId === product.variants.edges[0]?.node.id}
              onAdd={handleATC}
            />
          ))}
        </s-grid>
      </s-scroll-box>
    </s-stack>
  );
}
