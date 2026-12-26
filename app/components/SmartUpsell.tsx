import { useRef, useState } from "react";
import ToggleRow from "./ToggleRow";
import { useAppBridge } from "@shopify/app-bridge-react";
import type {
  ManualUpsellProductType,
  SmartUpsellProps,
  SmartUpsellType,
} from "app/types";
import { ProductListItem } from "./ProductListItem";
import { LayoutPicker } from "app/routes/LayoutPicker";
import { fallbackImage } from "app/constants";

const options = [
  {
    value: "related",
    label: "Related Products",
    description:
      "Automatically recommends items similar to what the customer is currently viewing or adding to their cart.",
  },
  {
    value: "complementary",
    label: "Complementary",
    description: "",
  },
  {
    value: "manual",
    label: "Manual Products",
    description:
      "Lets you hand-pick the exact products you want to display as upsells.",
  },
] as const;

export default function SmartUpsell({
  smartUpsell,
  updateSmartUpsell,
  currencyCode,
}: SmartUpsellProps) {
  const shopify = useAppBridge();

  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  const activeOption = options.find((opt) => opt.value === smartUpsell.source);

  const handleRemove = (id: string) => {
    updateSmartUpsell((prev) => ({
      ...prev,
      manualProducts: prev.manualProducts.filter(
        (product) => product.variantId !== id,
      ),
    }));
  };

  function formatCurrency(
    amount: number,
    currencyCode: string,
    locale = "en-US",
  ) {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
    }).format(amount);
  }

  const handleManualProducts = async () => {
    try {
      const selectedProducts = await shopify.resourcePicker({
        type: "product",
        multiple: smartUpsell.maxProducts,
        selectionIds: smartUpsell.manualProducts.map((product) => ({
          id: product.productId,
          variants: product.variantId ? [{ id: product.variantId }] : [],
        })),
        filter: {
          variants: true,
          draft: false,
          archived: false,
          query: "status:active inventory_total:>0",
        },
      });

      console.log(selectedProducts)

      if (!selectedProducts?.length) return;
      const parsedProducts: ManualUpsellProductType[] =
        selectedProducts.flatMap((product) =>
          (product.variants ?? []).map((variant) => {
            const image = variant.image;
            return {
              productId: product.id,
              productTitle: product.title,
              hasOnlyDefaultVariant: product.hasOnlyDefaultVariant,
              image:
                (typeof image === "string" ? image : image?.originalSrc) ??
                product.images?.[0]?.originalSrc ?? 
                fallbackImage,
              variantId: variant.id ?? "",
              price: formatCurrency(Number(variant?.price), currencyCode),
              variantTitle: variant.title ?? "",
              isAvailable: variant.availableForSale ?? false,
              inventory: variant.inventoryQuantity ?? 0,
              compare_at_price: variant?.compareAtPrice ? formatCurrency(Number(variant?.compareAtPrice), currencyCode) : 0,
            };
          }),
        );

      updateSmartUpsell((prev) => ({
        ...prev,
        manualProducts: parsedProducts,
      }));
    } catch (error) {
      console.error("Unable to select upsell products:", error);
      shopify.toast.show("Unable to select products. Please try again.", {
        isError: true,
      });
    }
  };

  const handleToggle = (key: keyof SmartUpsellType, value: boolean) => {
    updateSmartUpsell((previous) => ({ ...previous, [key]: value }));
  };

  const handleDragStart = (index: number) => {
    dragItem.current = index;
    setDraggingIndex(index);
  };

  const handleDragEnter = (index: number) => {
    dragOverItem.current = index;
  };

  const handleDragEnd = () => {
    const fromIndex = dragItem.current;
    const toIndex = dragOverItem.current;

    if (fromIndex !== null && toIndex !== null && fromIndex !== toIndex) {
      updateSmartUpsell((prev) => {
        const updatedList = [...prev.manualProducts];
        const [movedItem] = updatedList.splice(fromIndex, 1);
        updatedList.splice(toIndex, 0, movedItem);

        return {
          ...prev,
          manualProducts: updatedList,
        };
      });
    }

    dragItem.current = null;
    dragOverItem.current = null;
    setDraggingIndex(null);
  };

  return (
    <s-section>
      <ToggleRow
        heading
        title="Smart upsell"
        description="Suggest alternatives when an item sells out"
        icon="https://ik.imagekit.io/hs4gfzmpd/icons/smart-upsell-icon.png?updatedAt=1797244940321"
        enabled={smartUpsell.enabled}
        handleToggle={handleToggle}
        toggleKey="enabled"
      />
      <div className="my-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <h4 className="mb-2">Section title</h4>
          <s-text-field
            label="Section title"
            labelAccessibilityVisibility="exclusive"
            placeholder="You might also like"
            value={smartUpsell.title}
            onInput={(e) => {
              const currentVal = e?.currentTarget?.value ?? smartUpsell.title;
              updateSmartUpsell((previous) => ({
                ...previous,
                title: e?.currentTarget?.value ?? currentVal,
              }));
            }}
          />
        </div>
        <div>
          <h4 className="mb-2">Products shown</h4>
          <s-select
            label="Products shown"
            labelAccessibilityVisibility="exclusive"
            value={String(smartUpsell.maxProducts)}
            onChange={(e) => {
              const currentVal =
                e.currentTarget.value === undefined
                  ? smartUpsell.maxProducts
                  : Number(e.currentTarget.value);
              updateSmartUpsell((previous) => ({
                ...previous,
                maxProducts: currentVal,
              }));
            }}
          >
            <s-option value="2">2</s-option>
            <s-option value="4">4</s-option>
            <s-option value="6">6</s-option>
            <s-option value="8">8</s-option>
          </s-select>
        </div>
      </div>
      <fieldset className="mt-4 grid grid-cols-1 gap-3 border-0 p-0 sm:grid-cols-3">
        <legend className="sr-only">Recommendation source</legend>
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input
              type="radio"
              name="upsell_source"
              value={option.value}
              checked={smartUpsell.source === option.value}
              onChange={() =>
                updateSmartUpsell((previous) => ({
                  ...previous,
                  source: option.value,
                }))
              }
              className="peer sr-only"
            />
            <span className="flex h-12 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-xs font-medium text-gray-700 transition-all hover:border-gray-300 hover:bg-[#A3F3C5]/15 peer-checked:border-[#121418] peer-checked:bg-[#121418] peer-checked:text-white peer-checked:ring-2 peer-checked:ring-[#A3F3C5]/60 peer-checked:hover:bg-[#1d232c] peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-500">
              {option.label}
            </span>
          </label>
        ))}
      </fieldset>

      {smartUpsell.source === "related" && (
        <div className="py-2">
          <s-banner tone="info">{activeOption?.description}</s-banner>
        </div>
      )}

      {smartUpsell.source === "complementary" && (
        <div className="py-2">
          <s-banner tone="success">
            Complementary products are managed in{" "}
            <s-link
              href="shopify:admin/apps/search-and-discovery"
              target="_blank"
            >
              Shopify Search &amp; Discovery.
            </s-link>{" "}
            Products without pairs will show related items instead.
          </s-banner>
        </div>
      )}
      {smartUpsell.source === "manual" && (
        <>
          <p className="mt-2">{activeOption?.description}</p>
          <div className="mt-4">
            <s-select
              label="When to show"
              value={smartUpsell.manualDisplay ?? "soldOut"}
              onChange={(e) => {
                const manualDisplay =
                  e.currentTarget.value === "always" ? "always" : "soldOut";
                updateSmartUpsell((prev) => ({ ...prev, manualDisplay }));
              }}
            >
              <s-option value="soldOut">
                Only when a cart item is sold out
              </s-option>
              <s-option value="always">Always</s-option>
            </s-select>
          </div>
          <div className="my-4">
            <div className="flex gap-4">
              <button
                type="button"
                className="cursor-pointer basis-2/3 bg-[#121418] text-white px-4 py-2 rounded-sm flex gap-1 justify-center items-center"
                onClick={handleManualProducts}
              >
                <img
                  src="https://ik.imagekit.io/hs4gfzmpd/icons/select-products-icon.png?updatedAt=1797246304989"
                  alt=""
                  aria-hidden="true"
                  className="h-4 w-4"
                />
                <span>Select Products</span>
              </button>
              <button
                type="button"
                disabled={!smartUpsell.manualProducts.length}
                className={`basis-1/3 border rounded-sm cursor-pointer ${!smartUpsell.manualProducts.length && "opacity-50 pointer-events-none"}`}
                onClick={() =>
                  updateSmartUpsell((prev) => ({ ...prev, manualProducts: [] }))
                }
              >
                Clear All
              </button>
            </div>
          </div>

          <div className="mt-4 w-full">
            {/* Product Cards Stack */}
            <ul className="space-y-3">
              {smartUpsell.manualProducts.map((product, index) => (
                <li key={product.variantId || `${product.productId}-${index}`}>
                  <ProductListItem
                    index={index}
                    count={smartUpsell.manualProducts.length}
                    product={product}
                    handleRemove={handleRemove}
                    onDragStart={handleDragStart}
                    onDragEnter={handleDragEnter}
                    onDragEnd={handleDragEnd}
                    isDragging={draggingIndex === index}
                  />
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <LayoutPicker smartUpsell={smartUpsell} updateSmartUpsell={updateSmartUpsell} />
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <div className="my-2">
        <ToggleRow<SmartUpsellType>
          title={"Hide unavailable products"}
          description={"Never recommend something that is also sold out"}
          handleToggle={handleToggle}
          toggleKey="hideUnavailable"
          enabled={smartUpsell.hideUnavailable}
        />
      </div>
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <div className="my-2">
        <ToggleRow<SmartUpsellType>
          title={"Remove a product once it's added"}
          description={"Keeps the slider fresh after each add"}
          handleToggle={handleToggle}
          toggleKey="removeAfterAdd"
          enabled={smartUpsell.removeAfterAdd}
        />
      </div>
    </s-section>
  );
}
