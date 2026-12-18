import { authenticate } from "app/shopify.server";
import { ActionFunctionArgs, LoaderFunctionArgs, useFetcher, useLoaderData } from "react-router";
import "../app.css";
import Banner from "../components/Banner";
import StockAlerts from "../components/StockAlerts";
import SmartUpsell from "../components/SmartUpsell";
import RecentActivity from "../components/RecentActivity";
import CheckoutPreview from "../components/CheckoutPreview";
import UpsellPreview from "../components/UpsellPreview";
import { useEffect, useState } from "react";
import { useAppBridge } from "@shopify/app-bridge-react";
import { LOCATIONFETCH, SETCONFIGMETAFIELD } from "app/graphql/Inventory_queries";


export type StockAlertType = {
  enabled: boolean;
  lowStockThreshold: number;
  showExactQuantity: boolean;
  allowRemove: boolean;
  lowStockMessage: string;
};

export type SmartUpsellType = {
  enabled: boolean;
  title: string;
  maxProducts: number;
  source: "related" | "complementary" | "manual";
  fallbackToRelated: boolean;
  manualProducts: ManualUpsellProductType[];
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
  price: number | string;
};
export type CheckoutConfigType = {
  stockAlert: StockAlertType;
  upsell: SmartUpsellType;
};


const defaultConfig: CheckoutConfigType = {
  stockAlert: {
    enabled: true,
    lowStockThreshold: 5,
    showExactQuantity: true,
    allowRemove: true,
    lowStockMessage: "Only {{ Qty }} left in stock",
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

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const resp = await admin.graphql(LOCATIONFETCH);
  const result = await resp.json();
  const locations =
    result?.data?.deliveryProfiles?.nodes?.[0]?.profileLocationGroups?.[0]
      ?.locationGroup?.locations?.nodes ?? [];
  const currencyCode = result?.data?.shop?.currencyCode ?? 'USD';
  const shopId = result?.data?.shop?.id ?? null;
  const shopName = result?.data?.shop?.name ?? null;
  const initialState = result?.data?.shop?.metafield?.jsonValue ?? defaultConfig;
  return {
    locations,
    currencyCode,
    shopId,
    shopName,
    initialState
  };
};

export const action = async ({request}: ActionFunctionArgs) => {
  const {admin} = await authenticate.admin(request)
  const formData = await request.formData();
  const shopId = formData?.get('__shopId');
  const payload = formData?.get('payload');

  const resp = await admin.graphql(SETCONFIGMETAFIELD, {
    variables: {
      ownerId: shopId,
      value: payload as string,
    }
  });
  const result = await resp.json();
  console.log(result.data)
}


export default function Index() {
  const { locations, currencyCode, shopId, initialState } = useLoaderData<typeof loader>();
  const shopifyBridge = useAppBridge();
  const fetcher = useFetcher();
  const [checkoutConfig, setCheckoutConfig] =
    useState<CheckoutConfigType>(initialState);
  const [savedConfig, setSavedConfig] =
    useState<CheckoutConfigType>(initialState);
  const [loading, setLoading] = useState<boolean>(false);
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

  useEffect(() => {
    const hasChanges =
      JSON.stringify(checkoutConfig) !== JSON.stringify(savedConfig);
    if (hasChanges) {
      shopifyBridge.saveBar.show("save-config");
    } else {
      shopifyBridge.saveBar.hide("save-config");
    }
  }, [checkoutConfig, savedConfig, shopifyBridge]);

  const handleSave = async () => {
    const {
      upsell: { title, source, manualProducts },
    } = checkoutConfig;

    if (!title.trim()) {
      shopifyBridge.toast.show("Please enter an upsell title.");
      return;
    }

    if (source === "manual" && manualProducts.length === 0) {
      shopifyBridge.toast.show("Please select at least one manual product.");
      return;
    }
    shopifyBridge.loading(true);
    setLoading(true);
    try {
      await fetcher.submit({__shopId: shopId, payload: JSON.stringify(checkoutConfig)}, {method: 'POST'})
      await shopifyBridge.saveBar.hide("save-config");
      setSavedConfig(checkoutConfig);
    } catch (err) {
      shopifyBridge.toast.show("Could not save changes", { isError: true });
    } finally {
      setLoading(false);
      shopifyBridge.loading(false);
    }
  };

  const handleDiscard = () => {
    setCheckoutConfig(savedConfig);
    shopifyBridge.saveBar.hide("save-config");
  };

  return (
    <s-page inlineSize="large">
      <Banner />
      <section className="relative -mt-12 grid grid-cols-1 items-start gap-6 px-3 pb-6 sm:px-6 lg:grid-cols-2">
        <div className="min-w-0">
          <s-stack gap="large">
            <StockAlerts
              stockAlert={checkoutConfig.stockAlert}
              updateStockAlert={updateStockAlert}
              locations={locations}
            />
            <SmartUpsell
              smartUpsell={checkoutConfig.upsell}
              updateSmartUpsell={updateUpsell}
              currencyCode = {currencyCode}
            />
            <RecentActivity />
          </s-stack>
        </div>
        <div className="min-w-0 self-start sticky top-4">
          <s-section>
            <CheckoutPreview stockAlert={checkoutConfig.stockAlert} />
            <UpsellPreview smartUpsell={checkoutConfig.upsell} />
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
