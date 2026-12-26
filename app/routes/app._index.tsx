import { authenticate } from "app/shopify.server";
import {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  useFetcher,
  useLoaderData,
} from "react-router";
import "../app.css";
import Banner from "../components/Banner";
import StockAlerts from "../components/StockAlerts";
import SmartUpsell from "../components/SmartUpsell";
import RecentActivity from "../components/RecentActivity";
import CheckoutPreview from "../components/CheckoutPreview";
import UpsellPreview from "../components/UpsellPreview";
import { useEffect, useRef, useState } from "react";
import { useAppBridge } from "@shopify/app-bridge-react";
import {
  LOCATIONFETCH,
  SETCONFIGMETAFIELD,
  SHOPID,
} from "app/graphql/Inventory_queries";
import type {
  CheckoutConfigType,
  PreviewProduct,
  ShopifyProduct,
  ShopifyProductUpsell,
  SmartUpsellType,
  StockAlertType,
  UpsellPreviewProduct,
} from "app/types";
import { fallbackImage, initialConfig } from "app/constants";
import { getRecentActivities } from "app/utils/get-recent-activities.server";
import {
  applySidekickSettings,
  toSidekickSettings,
} from "app/utils/sidekick-settings";
import { getSaveBlocker } from "app/utils/validate-settings";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const resp = await admin.graphql(LOCATIONFETCH);
  const result = await resp.json();
  const locations = result?.data?.locations?.nodes ?? [];
  const locationTotal = result?.data?.locationsCount?.count ?? locations.length;
  const currencyCode = result?.data?.shop?.currencyCode ?? "USD";
  const shopId = result?.data?.shop?.id ?? null;
  const shopName = result?.data?.shop?.name ?? null;
  const savedSettings = result?.data?.shop?.metafield?.jsonValue ?? null;
  const initialState = savedSettings ?? initialConfig;
  const products = result?.data?.products.nodes ?? [];
  const checkoutPreviewProducts = products.slice(0, 2);
  const upsellPreviewProducts = products.slice(2, 5);

  //pull recent activities
  const initialActivities = await getRecentActivities(shopId, 8, 1);
  return {
    locations,
    locationTotal,
    currencyCode,
    shopId,
    shopName,
    initialState,
    isConfigured: savedSettings !== null,
    checkoutPreviewProducts,
    upsellPreviewProducts,
    products: result,
    initialActivities,
    renderTime: Date.now(),
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const pagination = formData?.get("pagination") ?? null;

  const payload = formData?.get("payload");

  // Always resolve the shop from the session, never from submitted data
  const shopResp = await admin.graphql(SHOPID);
  const shopId = (await shopResp.json())?.data?.shop?.id;
  if (!shopId) return { success: false };

  if (pagination != null) {
    const activities = await getRecentActivities(
      shopId,
      8,
      Math.floor(Number(pagination)) || 1,
    );
    return {
      success: true,
      ...activities,
    };
  }

  if (typeof payload !== "string") return { success: false };

  try {
    const resp = await admin.graphql(SETCONFIGMETAFIELD, {
      variables: { ownerId: shopId, value: payload },
    });
    const saved = (await resp.json())?.data?.metafieldsSet;

    if (!saved || saved.userErrors.length > 0) {
      console.error("Saving settings failed:", saved?.userErrors);
      return { success: false };
    }
    return { success: true };
  } catch (error) {
    if (error instanceof Response) throw error;
    console.error("Saving settings failed:", error);
    return { success: false };
  }
};

export const shouldRevalidate = ({
  formData,
  defaultShouldRevalidate,
}: {
  formData: FormData | undefined;
  defaultShouldRevalidate: boolean;
}) => {
  if (formData?.has("pagination")) {
    return false;
  }

  return defaultShouldRevalidate;
};

export default function Index() {
  const {
    locations,
    locationTotal,
    currencyCode,
    initialState,
    isConfigured,
    upsellPreviewProducts,
    checkoutPreviewProducts,
    initialActivities,
    renderTime,
  } = useLoaderData<typeof loader>();

  const shopifyBridge = useAppBridge();
  const fetcher = useFetcher();

  const [checkoutConfig, setCheckoutConfig] =
    useState<CheckoutConfigType>(initialState);
  const [savedConfig, setSavedConfig] =
    useState<CheckoutConfigType>(initialState);
  // Sidekick filled in the form before anything was ever saved. The first setup
  // must be saveable even if the merchant keeps every default.
  const [setupPending, setSetupPending] = useState(false);
  const hasUnsavedChanges =
    setupPending ||
    JSON.stringify(checkoutConfig) !== JSON.stringify(savedConfig);

  const saveFetcher = useFetcher<{ success: boolean }>();
  const submittedConfig = useRef<CheckoutConfigType | null>(null);
  const saving = saveFetcher.state !== "idle";

  const [page, setPage] = useState<number>(initialActivities.currentPage);
  const [activityData, setActivityData] = useState(
    initialActivities.activities,
  );

  const [totalPages, setTotalPages] = useState(initialActivities.totalPages);
  const isLoading = fetcher.state !== "idle";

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

  const formattedCheckoutProducts = (
    products: ShopifyProduct[],
  ): PreviewProduct[] =>
    products.map((product, index) => ({
      id: product.id,
      title: product.title,
      image: product.featuredMedia?.preview?.image?.url ?? fallbackImage,
      price: `$${Number(product.priceRangeV2.minVariantPrice.amount).toFixed(
        2,
      )}`,
      status: index === 0 ? "low-stock" : "out-of-stock",
    }));

  const formattedUpsellProducts = (
    products: ShopifyProductUpsell[],
  ): UpsellPreviewProduct[] =>
    products.map((product) => {
      const variant = product.variants.nodes[0];

      return {
        productTitle: product.title,
        image: product.featuredMedia?.preview?.image?.url ?? "",
        variantTitle: variant?.title ?? "Default Title",
        price: `$${Number(variant?.price ?? 0).toFixed(2)}`,
      };
    });

  useEffect(() => {
    if (hasUnsavedChanges) {
      shopifyBridge.saveBar.show("save-config");
    } else {
      shopifyBridge.saveBar.hide("save-config");
    }
  }, [hasUnsavedChanges, shopifyBridge]);

  // Report the save only once the server has confirmed the result
  useEffect(() => {
    const submitted = submittedConfig.current;
    if (saveFetcher.state !== "idle" || !submitted) return;

    submittedConfig.current = null;
    shopifyBridge.loading(false);

    if (saveFetcher.data?.success) {
      setSavedConfig(submitted);
      setSetupPending(false);
      shopifyBridge.toast.show("✅ Changes saved");
    } else {
      shopifyBridge.toast.show("Could not save changes", { isError: true });
    }
  }, [saveFetcher.state, saveFetcher.data, shopifyBridge]);

  const handleSave = () => {
    if (saving) return;

    const blocker = getSaveBlocker(checkoutConfig);
    if (blocker) {
      shopifyBridge.toast.show(blocker, { isError: true });
      return;
    }
    shopifyBridge.loading(true);
    submittedConfig.current = checkoutConfig;
    saveFetcher.submit(
      { payload: JSON.stringify(checkoutConfig) },
      { method: "POST" },
    );
  };

  const handleDiscard = () => {
    setCheckoutConfig(savedConfig);
    setSetupPending(false);
    shopifyBridge.saveBar.hide("save-config");
  };

  const handleNext = () => {
    if (fetcher.state !== "idle") return;
    if (page >= totalPages) return;

    const current = page + 1;

    fetcher.submit({ pagination: String(current) }, { method: "POST" });

    setPage(current);
  };

  const handlePrev = () => {
    if (isLoading || page <= 1) return;
    const current = page - 1;
    setPage(current);
    fetcher.submit({ pagination: String(current) }, { method: "POST" });
  };

  useEffect(() => {
    if (fetcher.data?.success && fetcher.data.activities) {
      setActivityData(fetcher.data.activities);
      setTotalPages(fetcher.data.totalPages);
    }
  }, [fetcher.data]);

  // Sidekick tools read the latest form through this ref, so they stay
  // registered while the merchant types
  const formState = useRef({ checkoutConfig, hasUnsavedChanges, isConfigured });
  useEffect(() => {
    formState.current = { checkoutConfig, hasUnsavedChanges, isConfigured };
  }, [checkoutConfig, hasUnsavedChanges, isConfigured]);

  useEffect(() => {
    const unregisterRead = shopifyBridge.tools.register(
      "get_stock_alert_settings",
      () => ({
        ...toSidekickSettings(formState.current.checkoutConfig),
        has_unsaved_changes: formState.current.hasUnsavedChanges,
      }),
    );

    const unregisterUpdate = shopifyBridge.tools.register(
      "update_stock_alert_settings",
      (input) => {
        const result = applySidekickSettings(
          formState.current.checkoutConfig,
          input ?? {},
        );
        if ("errors" in result) {
          return {
            ok: false,
            errors: result.errors,
            note: "Nothing was changed.",
          };
        }

        const { config } = result;
        // Update the ref now so a second call right after builds on this one
        formState.current.checkoutConfig = config;
        setCheckoutConfig(config);
        if (!formState.current.isConfigured) setSetupPending(true);

        const blocker = getSaveBlocker(config);

        return {
          ok: true,
          settings: toSidekickSettings(config),
          note: blocker
            ? `Changes are in the form, not saved. It can't be saved yet: ${blocker}`
            : "Changes are in the form, not saved. The merchant must review them and click Save.",
        };
      },
    );

    return () => {
      unregisterRead();
      unregisterUpdate();
    };
  }, [shopifyBridge]);

  return (
    <s-page inlineSize="large">
      <Banner
        stockAlertActive={checkoutConfig.stockAlert.enabled}
        needsSetup={!isConfigured}
      />
      <section className="relative -mt-12 grid grid-cols-1 items-start gap-6 px-3 pb-6 sm:px-6 lg:grid-cols-2">
        <div className="min-w-0">
          <s-stack gap="large">
            <StockAlerts
              stockAlert={checkoutConfig.stockAlert}
              updateStockAlert={updateStockAlert}
              locations={locations}
              locationTotal={locationTotal}
            />
            <SmartUpsell
              smartUpsell={checkoutConfig.upsell}
              updateSmartUpsell={updateUpsell}
              currencyCode={currencyCode}
            />
            <RecentActivity
              activities={activityData}
              handleNext={handleNext}
              handlePrev={handlePrev}
              initialActivities={initialActivities.activities}
              renderTime={renderTime}
              nextDisabled={isLoading || page >= totalPages}
              prevDisabled={isLoading || page <= 1}
              isLoading={isLoading}
            />
          </s-stack>
        </div>
        <div className="min-w-0 self-start sticky top-4">
          <s-section>
            <CheckoutPreview
              stockAlert={checkoutConfig.stockAlert}
              previewProducts={formattedCheckoutProducts(
                checkoutPreviewProducts,
              )}
            />
            <UpsellPreview
              smartUpsell={checkoutConfig.upsell}
              previewProducts={formattedUpsellProducts(upsellPreviewProducts)}
            />
          </s-section>
        </div>
      </section>
      <ui-save-bar id="save-config">
        <button
          onClick={handleSave}
          {...{
            variant: "primary",
            loading: saving ? "" : undefined,
          }}
        >
          Save
        </button>
        <button onClick={handleDiscard}>Discard</button>
      </ui-save-bar>
    </s-page>
  );
}
