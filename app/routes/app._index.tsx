import { authenticate } from "app/shopify.server";
import { LoaderFunctionArgs } from "react-router";
import "../app.css";
import Banner from "../components/Banner";
import StockAlerts from "../components/StockAlerts";
import SmartUpsell from "../components/SmartUpsell";
import RecentActivity from "../components/RecentActivity";
import CheckoutPreview from "../components/CheckoutPreview";
import UpsellPreview from "../components/UpsellPreview";
import { useEffect, useState } from "react";
import { useAppBridge } from "@shopify/app-bridge-react";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return null;
};

export type StockAlertType = {
  enabled: boolean;
  lowStockThreshold: number;
  checkIntervalSeconds: number;
  showExactQuantity: boolean;
  allowRemove: boolean;
};

export type SmartUpsellType = {
  enabled: boolean;
  title: string;
  maxProducts: number;
  source: string;
  fallbackToRelated: boolean;
  manualProducts: ManualUpsellProductType[] | [];
  hideUnavailable: boolean;
  removeAfterAdd: boolean;
};
export type ManualUpsellProductType = {
  productId: string;
  productTitle: string;
  image: string | null;
  variantId: string;
  variantTitle?: string;
  isAvailable: boolean;
  inventory: number;
};
export type CheckoutConfigType = {
  updatedAt: string;
  stockAlert: StockAlertType;
  upsell: SmartUpsellType;
};

const initialState: CheckoutConfigType = {
  updatedAt: "",
  stockAlert: {
    enabled: true,
    lowStockThreshold: 5,
    checkIntervalSeconds: 3,
    showExactQuantity: true,
    allowRemove: true,
  },
  upsell: {
    enabled: true,
    title: "You might also like",
    maxProducts: 4,
    source: "related",
    fallbackToRelated: true,
    manualProducts: [],
    hideUnavailable: false,
    removeAfterAdd: true,
  },
};

const initialManualUpsellProducts: ManualUpsellProductType[] | [] = [];

export default function Index() {
  const shopify = useAppBridge();
  const [checkoutConfig, setCheckoutConfig] =
    useState<CheckoutConfigType>(initialState);
  const [manualUpsellProducts, setManualUpsellProducts] = useState(
    initialManualUpsellProducts,
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [isSaveEnabled, setIsSaveEnabled] = useState<boolean>(false);
  const updateStockAlert = async (
    update: (previous: StockAlertType) => StockAlertType,
  ) => {
    setCheckoutConfig((previous) => ({
      ...previous,
      stockAlert: update(previous.stockAlert),
    }));
  };

  const updateUpsell = async (
    update: (previous: SmartUpsellType) => SmartUpsellType,
  ) => {
    setCheckoutConfig((previous) => ({
      ...previous,
      upsell: update(previous.upsell),
    }));
  };

  useEffect(() => {
    const hasChanges =
      JSON.stringify(checkoutConfig) !== JSON.stringify(initialState);

    if (hasChanges) {
      shopify.saveBar.show("save-config");
      setIsSaveEnabled(true);
    } else {
      shopify.saveBar.hide("save-config");
      setIsSaveEnabled(false)
    }
  }, [checkoutConfig, initialState]);

  const handleSave = async () => {
    shopify.loading(true);
    setLoading(true);
    try {
      await new Promise((res) => setTimeout(() => res(""), 2000));
      console.log(checkoutConfig);
      console.log("Changes Saved");
      setLoading(false);
    } catch (err) {
      console.error("Save failed:", err);
      shopify.toast.show("Could not save changes", { isError: true });
    } finally {
      await shopify.saveBar.hide("save-config");
      shopify.loading(false);
      setIsSaveEnabled(false);
    }
  };

  const handleDiscard = () => {
    console.log(checkoutConfig);
    console.log("Changes Discarded");
    setCheckoutConfig(initialState);
    shopify.saveBar.hide("save-config");
  };
  return (
    <s-page inlineSize="large">
      <Banner checkoutConfig={checkoutConfig} isSaveEnabled={isSaveEnabled} loading={loading} handleSave={handleSave}/>
      <section className="relative -mt-12 grid grid-cols-1 items-start gap-6 px-3 pb-6 sm:px-6 lg:grid-cols-2">
        <div className="min-w-0">
          <s-stack gap="large">
            <StockAlerts
              stockAlert={checkoutConfig.stockAlert}
              updateStockAlert={updateStockAlert}
            />
            <SmartUpsell
              smartUpsell={checkoutConfig.upsell}
              updateSmartUpsell={updateUpsell}
              products={manualUpsellProducts}
              updateProducts={setManualUpsellProducts}
            />
            <RecentActivity />
          </s-stack>
        </div>
        <div className="min-w-0 self-start sticky top-4">
          <s-section>
            <CheckoutPreview />
            <UpsellPreview />
          </s-section>
        </div>
      </section>
      <ui-save-bar id="save-config">
        <button
          onClick={handleSave}
          {...{
            variant: "primary",
            loading: loading ? "" : undefined,
          }}
        >
          Save
        </button>
        <button onClick={handleDiscard}>Discard</button>
      </ui-save-bar>
    </s-page>
  );
}
