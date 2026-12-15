import ToggleRow from "./ToggleRow";
import { useAppBridge } from "@shopify/app-bridge-react";
import type {
  ManualUpsellProductType,
  SmartUpsellType,
} from "app/routes/app._index";


type SmartUpsellProps = {
  smartUpsell: SmartUpsellType;
  updateSmartUpsell: (
    update: (previous: SmartUpsellType) => SmartUpsellType,
  ) => void;
  products: ManualUpsellProductType[];
  updateProducts: (
    update: (previous: ManualUpsellProductType[]) => ManualUpsellProductType[],
  ) => void;
};

export default function SmartUpsell({
  smartUpsell,
  updateSmartUpsell,
  products,
  updateProducts,
}: SmartUpsellProps) {
  const shopify = useAppBridge();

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
      description:
        "Suggests items frequently bought together with the selected product to increase average order value.",
    },
    {
      value: "manual",
      label: "Manual Products",
      description:
        "Lets you hand-pick the exact products you want to display as upsells.",
    },
  ];

  const activeOption = options.find((opt) => opt.value === smartUpsell.source);

  const handleRemove = (id: number) => {
    updateProducts((previous) => previous.filter((item) => item.id !== id));
  };

  const handleManualProducts = async () => {
    const selectedProducts = await shopify.resourcePicker({
      type: 'product',
      multiple: true,
      filter: {
        variants: true,
        draft: false,
        archived: false,
        query: "status:active inventory_total:>0",
      }
    });
    console.log(selectedProducts)
  }

  const handleToggle = (key: keyof SmartUpsellType, value: boolean) => {
    updateSmartUpsell((previous) => ({ ...previous, [key]: value }));
  };

  return (
    <s-section>
      <ToggleRow
        heading
        title="Smart upsell"
        description="Suggest alternatives when an item sells out"
        icon="https://ik.imagekit.io/hs4gfzmpd/icons/smart-upsell-icon.png"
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
            value={smartUpsell.title}
            onInput={(e) =>{
              const currentVal = e?.currentTarget?.value ?? smartUpsell.title;
              updateSmartUpsell((previous) => ({
                ...previous,
                title: e?.currentTarget?.value ?? currentVal,
              }))
            }
            }
          />
        </div>
        <div>
          <h4 className="mb-2">Products shown</h4>
          <s-select
            label="Products shown"
            labelAccessibilityVisibility="exclusive"
            value={String(smartUpsell.maxProducts)}
            onChange={(e) => {
              const currentVal = e.currentTarget.value === undefined ? smartUpsell.maxProducts : Number(e.currentTarget.value);
              updateSmartUpsell((previous) => ({
                ...previous,
                maxProducts: currentVal,
              }))
            }
            }
          >
            <s-option value="2">2</s-option>
            <s-option value="4">4</s-option>
            <s-option value="6">6</s-option>
            <s-option value="8">8</s-option>
          </s-select>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input
              type="radio"
              name="upsell_source"
              value={option.value}
              checked={smartUpsell.source === option.value}
              onChange={(e) =>
                updateSmartUpsell((previous) => ({
                  ...previous,
                  source: e.target.value,
                }))
              }
              className="peer sr-only"
            />
            <div className="flex h-12 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-xs font-medium text-gray-700 transition-all hover:border-gray-300 hover:bg-[#A3F3C5]/15 peer-checked:border-[#121418] peer-checked:bg-[#121418] peer-checked:text-white peer-checked:ring-2 peer-checked:ring-[#A3F3C5]/60 peer-checked:hover:bg-[#1d232c]">
              {option.label}
            </div>
          </label>
        ))}
      </div>
      {/* Dynamic Description Box */}
      {activeOption && <h4 className="mt-2">{activeOption.description}</h4>}
      {smartUpsell.source === "manual" && (
        <>
          <div className="my-4">
            <div className="flex gap-4">
              <button className="basis-2/3 bg-[#121418] text-white px-4 py-2 rounded-sm flex gap-1 justify-center items-center" onClick={handleManualProducts}>
                <img src="https://ik.imagekit.io/hs4gfzmpd/icons/select-products-icon.png" alt="add products" className="h-4 w-4"/>
                <span>Select Products</span>
              </button>
              <button className="basis-1/3 border rounded-sm">Clear All</button>
            </div>
          </div>

          <div className="mt-4 w-full">
            {/* Product Cards Stack */}
            <div className="space-y-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-gray-200/90 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition hover:border-gray-300"
                >
                  {/* Left Side: Drag Handle + Thumbnail + Product Info */}
                  <div className="flex min-w-0 items-center gap-3.5">
                    {/* 6-Dot Drag Handle */}
                    <button
                      type="button"
                      aria-label="Reorder product"
                      className="cursor-grab text-gray-400 hover:text-gray-600 active:cursor-grabbing"
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                      >
                        <circle cx="5.5" cy="3" r="1.15" />
                        <circle cx="10.5" cy="3" r="1.15" />
                        <circle cx="5.5" cy="8" r="1.15" />
                        <circle cx="10.5" cy="8" r="1.15" />
                        <circle cx="5.5" cy="13" r="1.15" />
                        <circle cx="10.5" cy="13" r="1.15" />
                      </svg>
                    </button>

                    {/* Image Placeholder Box */}
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3F4F6] text-gray-400">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        viewBox="0 0 24 24"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m21 15-5-5L5 21"
                        />
                      </svg>
                    </div>

                    {/* Title & Price/Stock */}
                    <div className="min-w-0">
                      <h4 className="truncate text-[15px] font-semibold text-gray-900">
                        {product.name}
                      </h4>
                      <p className="mt-0.5 truncate text-[13px] text-gray-500">
                        {product.price} <span className="mx-1">•</span>{" "}
                        {product.stock}
                      </p>
                    </div>
                  </div>

                  {/* Right Side: Status Pill + Remove Button */}
                  <div className="flex shrink-0 items-center gap-3">
                    {product.available ? (
                      <span className="rounded-lg bg-[#E6F6EC] px-3 py-1 text-[13px] font-medium text-[#18794E]">
                        Available
                      </span>
                    ) : (
                      <span className="rounded-lg bg-[#FDF3D7] px-3 py-1 text-[13px] font-medium text-[#946300]">
                        Sold out
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemove(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 18 18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      <div className="mt-6 mb-2">
        <s-divider color="strong" />
      </div>
      <div className="my-2">
        <ToggleRow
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
        <ToggleRow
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
