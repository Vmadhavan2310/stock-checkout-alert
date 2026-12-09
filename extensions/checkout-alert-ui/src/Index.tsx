import "@shopify/ui-extensions/preact";
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";

export default () => {
  render(<Index />, document.body);
};

function Index() {
  const { target, applyCartLinesChange, storage } = shopify;
  const variantId = target.value.merchandise.id;
  const productId = target.value.merchandise.product.id;
  let zeroStockProducts: string[] = [];

  const [isZeroInventory, setZeroInventory] = useState<boolean>(false);

  //   useEffect(() => {
  //     (async () => {
  //       const resp = await shopify.query(`
  //         query Recommendations($productId: ID!) {
  //             productRecommendations(productId: $productId, intent: RELATED) {
  //                 id
  //                 title
  //             }
  //         }`,
  //         {
  //           variables: {
  //             productId: "gid://shopify/Product/10433514537235",
  //           },
  //         },
  //       );
  //       console.log(resp);
  //     })();
  //   }, []);

  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const checkInventory = async () => {
      try {
        console.log("Calling API:", variantId);

        const token = await shopify.sessionToken.get();

        const response = await fetch(
          `https://clusters-nancy-near-calm.trycloudflare.com/api/checkout-stock?variantId=${encodeURIComponent(variantId)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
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

  const handleRemove = async () => {
    await applyCartLinesChange({
      id: target.value.id,
      type: "removeCartLine",
      quantity: target.value.quantity,
    });
  };

  useEffect(() => {
    (async () => {
      zeroStockProducts = (await storage.read("zeroProducts")) ?? [];
      if (isZeroInventory) {
        zeroStockProducts.push(productId);
        await storage.write("zeroProducts", zeroStockProducts);
      } else {
        zeroStockProducts = zeroStockProducts.filter((id) => id !== productId);
        await storage.write("zeroProducts", zeroStockProducts);
      }
    })();
  }, [isZeroInventory]);

  return (
    <>
      {isZeroInventory && (
        <s-stack
          direction="inline"
          gap="large"
          justifyContent="start"
          alignItems="center"
          paddingBlock="small"
        >
          <s-stack alignItems="center">
            <s-text tone="critical">Item Out of Stock</s-text>
          </s-stack>
          <s-press-button pressed onClick={handleRemove}>
            Remove
          </s-press-button>
        </s-stack>
      )}
    </>
  );
}
