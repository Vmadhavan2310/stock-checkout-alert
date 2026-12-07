
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";

export default () => {
  render(<Index />, document.body);
};

function Index() {
  const { target } = shopify;
  const variantId = target.value.merchandise.id;

  const [isZeroInventory, setZeroInventory] = useState(false);

  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const checkInventory = async () => {
      try {
        console.log("Calling API:", variantId);

        const token = await shopify.sessionToken.get();

        const response = await fetch(
          `https://wyoming-packet-imposed-module.trycloudflare.com/api/checkout-stock?variantId=${encodeURIComponent(variantId)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Stock request failed: ${response.status}`);
        }

        const data = await response.json();

        if (active) {
          setZeroInventory(data.isZeroInventory);
        }
      } catch (error) {
        console.error("Inventory polling error:", error);
      } finally {
        if (active) {
          timeoutId = setTimeout(checkInventory, 5000);
        }
      }
    };

    checkInventory();

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [variantId]);

  return (
    <>
      {isZeroInventory && (
        <s-text tone="critical">Item Out of Stock</s-text>
      )}
    </>
  );
}
