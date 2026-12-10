import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";
import { fetchProductRecommendations } from "./product_recommendations";

export default function extension() {
  render(<UpsellSlider />, document.body);
}

function UpsellSlider() {
  const { query, applyCartLinesChange } = shopify;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleProducts, setVisibleProducts] = useState<any[]>([]);
  const [slides, setSlides] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides) % slides);
  };

  const handleATC = async (id: string) => {
    setLoading(true)
    await applyCartLinesChange({
      type: "addCartLine",
      merchandiseId: id,
      quantity: 1,
    });
    setLoading(false);
  };

  console.log(visibleProducts);
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function readStorage() {
      try {
        const zeroProductsList =
          await shopify.storage.read<string[]>("zeroProducts");

        if (!stopped && zeroProductsList?.length && !visibleProducts.length) {
          const recommendedProducts = await fetchProductRecommendations(
            query,
            zeroProductsList,
          );
          setSlides(recommendedProducts.length);
          setVisibleProducts(recommendedProducts);
        }
      } catch (error) {
        console.error("Storage read failed:", error);
      } finally {
        if (!stopped) {
          timer = setTimeout(readStorage, 2000);
        }
      }
    }

    void readStorage();

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {visibleProducts.length > 0 && (
        <s-stack gap="base" paddingBlock="large">
          <s-stack
            direction="inline"
            justifyContent="space-between"
            alignItems="center"
          >
            <s-heading>You might also like</s-heading>

            <s-stack direction="inline" justifyContent="end" gap="base">
              <s-clickable onClick={handlePrev}>
                <s-box inlineSize="24px">
                  <s-image
                    src="https://ik.imagekit.io/hs4gfzmpd/icons/left-arrow-icon-blue.svg"
                    alt="Next product"
                  />
                </s-box>
              </s-clickable>
              <s-clickable onClick={handleNext}>
                <s-box inlineSize="24px">
                  <s-image
                    src="https://ik.imagekit.io/hs4gfzmpd/icons/right-arrow-button-svgrepo-com_0dUGO9bhy.svg"
                    alt="Next product"
                  />
                </s-box>
              </s-clickable>
            </s-stack>
          </s-stack>

          <s-scroll-box maxInlineSize="600px" overflow="hidden">
            <s-grid
              gridTemplateColumns="repeat(2, minmax(300px, 1fr))"
              gap="small"
              paddingBlock="base"
            >
              <s-box
                key={visibleProducts[currentIndex].id}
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
                    <s-product-thumbnail
                      src={
                        visibleProducts[currentIndex]?.images?.edges[0]?.node
                          ?.url
                      }
                    />
                  </s-grid-item>

                  <s-grid-item>
                    <s-text>{visibleProducts[currentIndex].title}</s-text>
                  </s-grid-item>

                  <s-grid-item>
                    <s-button
                      variant="primary"
                      loading={loading}
                      onClick={() =>
                        handleATC(
                          visibleProducts[currentIndex].variants.edges[0].node
                            .id,
                        )
                      }
                    >
                      Add
                    </s-button>
                  </s-grid-item>
                </s-grid>
              </s-box>
              {visibleProducts.length > 1 && (
                <s-box
                  key={visibleProducts[currentIndex + 1].id}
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
                      <s-product-thumbnail
                        src={
                          visibleProducts[currentIndex + 1]?.images?.edges[0]
                            ?.node?.url
                        }
                      />
                    </s-grid-item>

                    <s-grid-item>
                      <s-text>{visibleProducts[currentIndex + 1].title}</s-text>
                    </s-grid-item>

                    <s-grid-item>
                      <s-button
                      loading={loading}
                        variant="primary"
                        onClick={() =>
                          handleATC(
                            visibleProducts[currentIndex + 1].variants.edges[0]
                              .node.id,
                          )
                        }
                      >
                        Add
                      </s-button>
                    </s-grid-item>
                  </s-grid>
                </s-box>
              )}
            </s-grid>
          </s-scroll-box>
        </s-stack>
      )}
    </>
  );
}
