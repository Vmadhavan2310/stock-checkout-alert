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
  const [inventoryAlert, setInventoryAlert] = useState({
    variantId: "",
    isZeroInventory: false,
    isLowInventory: false,
    inventoryQty: 0,
  });

  useEffect(() => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout>;

    const checkInventory = async () => {
      try {
        const token = await shopify.sessionToken.get();

        const response = await fetch(
          `https://precise-cottage-staying-basketball.trycloudflare.com/api/checkout-stock?variantId=${encodeURIComponent(variantId)}`,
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
          setInventoryAlert(data);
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
      if (inventoryAlert.isZeroInventory) {
        zeroStockProducts.push(productId);
        await storage.write("zeroProducts", zeroStockProducts);
      } else {
        zeroStockProducts = zeroStockProducts.filter((id) => id !== productId);
        await storage.write("zeroProducts", zeroStockProducts);
      }
    })();
  }, [inventoryAlert.isZeroInventory]);
console.log(inventoryAlert)
  return (
    <>
      {inventoryAlert.isZeroInventory && (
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
      {inventoryAlert.isLowInventory && (
        <s-stack>
          <s-text tone="warning" type="small">
            {" "}
            Only {inventoryAlert.inventoryQty} left in stock
          </s-text>
        </s-stack>
      )}
    </>
  );
}
