import { authenticate } from "app/shopify.server";
import { LoaderFunctionArgs } from "react-router";
import "../app.css";
import Banner from "../components/Banner";
import StockAlerts from "../components/StockAlerts";
import SmartUpsell from "../components/SmartUpsell";
import RecentActivity from "../components/RecentActivity";
import CheckoutPreview from "../components/CheckoutPreview";
import UpsellPreview from "../components/UpsellPreview";
import { useState } from "react";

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
type CheckoutConfigType = {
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
  const [checkoutConfig, setCheckoutConfig] =
    useState<CheckoutConfigType>(initialState);
  const [manualUpsellProducts, setManualUpsellProducts] = useState(
    initialManualUpsellProducts,
  );

  const updateStockAlert = (
    update: (previous: StockAlertType) => StockAlertType,
  ) => {
    setCheckoutConfig((previous) => ({
      ...previous,
      stockAlert: update(previous.stockAlert),
    }));
  };

  const updateUpsell = (
    update: (previous: SmartUpsellType) => SmartUpsellType,
  ) => {
    setCheckoutConfig((previous) => ({
      ...previous,
      upsell: update(previous.upsell),
    }));
  };
console.log(checkoutConfig)
  return (
    <s-page inlineSize="large">
      <Banner />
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
    </s-page>
  );
}
