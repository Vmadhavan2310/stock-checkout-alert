import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";

export default function extension() {
  render(<UpsellSlider />, document.body);
}

const upselling_products = [
  {
    id: "1",
    title: "Travel pouch",
    image_url:
      "https://cdn.shopify.com/s/files/1/0995/3896/0659/files/leather-jacket-and-tea_925x_e2e0b40f-a460-4dcb-a9ab-bb213c684dd9_128x128.jpg?v=1784702522",
  },
  {
    id: "2",
    title: "Gift packaging",
    image_url:
      "https://hydrogen-sandbox-ohdifogo.myshopify.com/cdn/shop/files/photo-1587049352846-4a222e784d38.jpg",
  },
  {
    id: "3",
    title: "Cleaning kit",
    image_url:
      "https://hydrogen-sandbox-ohdifogo.myshopify.com/cdn/shop/files/leather-jacket-and-tea_925x_e2e0b40f-a460-4dcb-a9ab-bb213c684dd9.jpg",
  },
  {
    id: "4",
    title: "T-Shirt Sleeves",
    image_url:
      "https://hydrogen-sandbox-ohdifogo.myshopify.com/cdn/shop/files/babys-room_925x_3bdeb1a1-9891-4830-9bd8-c6618e12a5e7.jpg",
  },
];

function UpsellSlider() {
  const slides = upselling_products.length;

  const entry = shopify.appMetafields.value.find(
    ({ target, metafield }) =>
      target.type === "cart" &&
      metafield.namespace === "checkout" &&
      metafield.key === "upsell",
  );

  const message = entry?.metafield.value;
  console.log(shopify);
  useEffect(() => {
    if (message === undefined) return;

    console.log("Shared message changed:", entry);

    // Run your logic here.
  }, [message]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides) % slides);
  };

  const visibleProducts = [
    upselling_products[currentIndex],
    upselling_products[(currentIndex + 1) % slides],
  ];
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function readStorage() {
      try {
        const value = await shopify.storage.read<string[]>("zeroProducts");

        if (!stopped) {
          console.log(value);
          // Update local state here if needed.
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
          {visibleProducts.map((product) => (
            <s-box
              key={product.id}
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
                  <s-product-thumbnail src={product.image_url} />
                </s-grid-item>

                <s-grid-item>
                  <s-text>{product.title}</s-text>
                </s-grid-item>

                <s-grid-item>
                  <s-button variant="primary">Add</s-button>
                </s-grid-item>
              </s-grid>
            </s-box>
          ))}
        </s-grid>
      </s-scroll-box>
    </s-stack>
  );
}
