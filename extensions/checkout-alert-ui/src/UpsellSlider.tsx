import "@shopify/ui-extensions/preact";
import { render } from "preact";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "preact/hooks";
import {
  fetchProductRecommendations,
  RecommendationType,
  ReplacedProductInfo,
  type SoldOutItem,
  type RecommendedProduct,
} from "./product_recommendations";
import { RowProductUpsell } from "./Components/RowProductUpsell";
import { SingleProductUpsell } from "./Components/SingleProductUpsell";
import { GridProductUpsell } from "./Components/GridProductUpsell";
import { addOrReplaceVariant } from "./utils/cartLines";
import { soldOutKey, UPSELL_ANCHOR_KEY } from "./constants";
import { ActivityPayload, reportActivity } from "./utils/reportActivity";

const POLL_INTERVAL_MS = 2000;
// How long to wait before asking Shopify again after nothing was found
const EMPTY_RETRY_MS = 10000;

type Layout = "column" | "row" | "grid";

type UpsellConfig = {
  enabled: boolean;
  title: string;
  maxProducts: number;
  source: "related" | "complementary" | "manual";
  fallbackToRelated: boolean;
  manualProducts: {
    productId: string;
    productTitle: string;
    hasOnlyDefaultVariant: boolean;
    image: string | null;
    variantId: string;
    variantTitle?: string;
    isAvailable: boolean;
    inventory: number;
    price: number | string;
    compare_at_price: number | string;
  }[];
  manualDisplay: "soldOut" | "always";
  hideUnavailable: boolean;
  removeAfterAdd: boolean;
  layout: Layout;
  arrowPosition: "top" | "bottom";
};

const initialState: UpsellConfig = {
  enabled: true,
  title: "You might also like",
  maxProducts: 6,
  source: "complementary",
  fallbackToRelated: true,
  manualProducts: [],
  manualDisplay: "soldOut",
  hideUnavailable: true,
  removeAfterAdd: true,
  layout: "row",
  arrowPosition: "top",
};

const LAYOUTS = {
  grid: {
    visibleCount: 4,
    paged: true,
    columns: "1fr 1fr",
    charsPerLine: 18,
    rows: "1fr 1fr",
    Card: GridProductUpsell,
  },
  row: {
    visibleCount: 2,
    paged: false,
    columns: "repeat(2, minmax(300px, 1fr))",
    // The text column is only about 120px wide in this layout
    charsPerLine: 17,
    rows: "1fr",
    Card: RowProductUpsell,
  },
  column: {
    visibleCount: 2,
    paged: true,
    columns: "1fr",
    charsPerLine: 28,
    rows: "auto",
    Card: RowProductUpsell,
  },
} as const;

type OOSProdutType = {
  replacedProduct: ReplacedProductInfo | null;
  recommendationType: RecommendationType;
  soldOutItem: SoldOutItem | null;
};

const getVariantId = (product: RecommendedProduct) =>
  product.variants.edges[0]?.node.id;

function getRawConfig(): string | undefined {
  const entry = shopify.appMetafields.value.find(
    ({ target, metafield }) =>
      target.type === "shop" && metafield.key === "checkout_config",
  );
  return entry ? String(entry.metafield.value) : undefined;
}

function parseConfig(raw?: string): UpsellConfig {
  // Nothing saved yet: stay off, as the settings page shows
  if (!raw) return { ...initialState, enabled: false };
  try {
    return { ...initialState, ...JSON.parse(raw).upsell };
  } catch (error) {
    console.error("Upsell config parsing failed:", error);
    return initialState;
  }
}

export default function extension() {
  render(<UpsellSlider />, document.body);
}

function UpsellSlider() {
  const { query, applyCartLinesChange, appMetafields, lines, sessionToken } =
    shopify;
  const [rawConfig, setRawConfig] = useState(getRawConfig);
  const config = useMemo(() => parseConfig(rawConfig), [rawConfig]);
  const cartLines = lines.value ?? [];

  const filteredConfig = useMemo(() => {
    const cartProductIds = new Set(
      cartLines.map((line) => line.merchandise.product.id),
    );

    const cartVariantIds = new Set(
      cartLines.map((line) => line.merchandise.id),
    );

    return {
      ...config,
      manualProducts: config.manualProducts.filter(
        (product) =>
          !cartProductIds.has(product.productId) &&
          !cartVariantIds.has(product.variantId),
      ),
    };
  }, [config, cartLines]);

  // Async work reads the latest config without restarting effects
  const configRef = useRef(filteredConfig);
  configRef.current = filteredConfig;

  // The checker below pauses while an add is changing the cart
  const addingRef = useRef(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loadingVariantId, setLoadingVariantId] = useState<string | null>(null);
  const [addFailed, setAddFailed] = useState(false);
  const [outOfStockProducts, setOutOfStockProducts] =
    useState<OOSProdutType | null>(null);

  useEffect(
    () => appMetafields.subscribe(() => setRawConfig(getRawConfig())),
    [appMetafields],
  );

  const total = products.length;
  const { visibleCount, paged, columns, rows, charsPerLine, Card } = LAYOUTS[config.layout];
  const stepCount = paged ? Math.ceil(total / visibleCount) : total;
  const activeStep = stepCount ? currentIndex % stepCount : 0;
  const canSlide = stepCount > 1;

  const handleNext = useCallback(
    () => setCurrentIndex((activeStep + 1) % stepCount),
    [activeStep, stepCount],
  );

  const handlePrev = useCallback(
    () => setCurrentIndex((activeStep - 1 + stepCount) % stepCount),
    [activeStep, stepCount],
  );

  const handleATC = useCallback(
    async (variantId: string, productTitle?: string, productId?: string) => {
      const soldOutItem = outOfStockProducts?.soldOutItem ?? null;
      addingRef.current = true;
      setLoadingVariantId(variantId);
      setAddFailed(false);
      let added = false;
      try {
        added = await addOrReplaceVariant(
          applyCartLinesChange,
          () => lines.value ?? [],
          variantId,
          soldOutItem?.variantId,
        );
        if (!added) {
          setAddFailed(true);
          return;
        }

        // Keep suggesting after the sold-out item is gone, also on reload
        if (soldOutItem) {
          await shopify.storage.write(UPSELL_ANCHOR_KEY, soldOutItem);
        }

        if (configRef.current.removeAfterAdd) {
          setProducts((prev) =>
            prev.filter((p) => getVariantId(p) !== variantId),
          );
        }
        const payload: ActivityPayload = {
          variantId,
          productTitle: productTitle ?? "",
          upsell_type: outOfStockProducts?.recommendationType ?? "manual",
          ...outOfStockProducts?.replacedProduct,
          type: "REPLACED",
          productId
        };
        reportActivity(sessionToken, payload);
      } catch (error) {
        console.error("Add to cart failed:", error);
        // The add itself may have worked before a later step failed
        if (!added) setAddFailed(true);
      } finally {
        addingRef.current = false;
        setLoadingVariantId(null);
      }
    },
    [applyCartLinesChange, lines, outOfStockProducts, sessionToken],
  );

  useEffect(() => {
    if (!config.enabled) return;

    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    // What the current suggestions were loaded for
    let loadedFor: string | null = null;
    let lastRequest = { key: "", at: 0 };

    async function load() {
      try {
        if (addingRef.current) return;
        const { source, manualDisplay, removeAfterAdd } = configRef.current;
        const cart = lines.value ?? [];
        const [anchor, ...soldOutFlags] = await Promise.all([
          shopify.storage.read<SoldOutItem>(UPSELL_ANCHOR_KEY),
          ...cart.map((line) =>
            shopify.storage.read<boolean>(soldOutKey(line.merchandise.id)),
          ),
        ]);
        if (stopped || addingRef.current) return;

        // Only items still in the cart count, matched by exact variant
        const soldOutLine = cart.find((_, index) => soldOutFlags[index]);
        const alwaysShow = source === "manual" && manualDisplay === "always";
        const soldOutItem: SoldOutItem | null = soldOutLine
          ? {
              variantId: soldOutLine.merchandise.id,
              productId: soldOutLine.merchandise.product.id,
              title: soldOutLine.merchandise.title,
            }
          : anchor;
        const trigger =
          soldOutItem?.variantId ?? (alwaysShow ? "always" : null);

        if (!trigger) {
          loadedFor = null;
          lastRequest = { key: "", at: 0 };
          setOutOfStockProducts(null);
          setProducts((prev) => (prev.length ? [] : prev));
          return;
        }
        // Prices depend on the country, so a new one reloads them
        const country = shopify.localization.country.value?.isoCode;
        const key = `${trigger}|${country ?? ""}`;
        if (key === loadedFor) return;
        if (
          key === lastRequest.key &&
          Date.now() - lastRequest.at < EMPTY_RETRY_MS
        ) {
          return;
        }
        lastRequest = { key, at: Date.now() };

        const { recommended, replacedProduct, recommendationType } =
          await fetchProductRecommendations(
            query,
            soldOutItem,
            configRef.current,
            country,
          );
        if (stopped || addingRef.current) return;

        const inCart = new Set(
          (lines.value ?? []).map((line) => line.merchandise.id),
        );

        setOutOfStockProducts({
          recommendationType,
          replacedProduct,
          soldOutItem,
        });
        setProducts(
          removeAfterAdd
            ? recommended.filter((p) => !inCart.has(getVariantId(p)))
            : recommended,
        );
        if (recommended.length) loadedFor = key;
      } catch (error) {
        console.error("Upsell recommendations failed:", error);
      } finally {
        // Keep checking, so suggestions follow restocks and cart changes
        if (!stopped) timer = setTimeout(load, POLL_INTERVAL_MS);
      }
    }

    void load();

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [config.enabled, rawConfig, query, lines]);

  const visible = useMemo(() => {
    if (paged) {
      const start = activeStep * visibleCount;
      return products.slice(start, start + visibleCount);
    }
    return Array.from(
      { length: Math.min(total, visibleCount) },
      (_, i) => products[(activeStep + i) % total],
    );
  }, [products, total, activeStep, visibleCount, paged]);

  if (!config.enabled || !total) return null;

  return (
    <s-stack gap="base" paddingBlock="large">
      <s-stack
        direction="inline"
        justifyContent="space-between"
        alignItems="center"
      >
        <s-heading>{config.title}</s-heading>

        {canSlide && filteredConfig.arrowPosition === "top" && (
          <Pager
            current={activeStep + 1}
            total={stepCount}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        )}
      </s-stack>

      <s-stack>
        {total === 1 ? (
          <SingleProductUpsell
            product={products[0]}
            loading={loadingVariantId === getVariantId(products[0])}
            onAdd={handleATC}
          />
        ) : (
          <s-scroll-box maxInlineSize="600px" overflow="hidden">
            <s-grid
              gridTemplateColumns={columns}
              gridTemplateRows={rows}
              gap="small"
              paddingBlock="base"
            >
              {visible.map((product) => (
                <Card
                  key={getVariantId(product) ?? product.id}
                  product={product}
                  charsPerLine={charsPerLine}
                  loading={loadingVariantId === getVariantId(product)}
                  onAdd={handleATC}
                />
              ))}
            </s-grid>
          </s-scroll-box>
        )}
        {/* Always on the page, so screen readers announce the message */}
        <s-stack accessibilityRole="alert">
          {addFailed && (
            <s-text tone="critical">
              {shopify.i18n.translate("addFailed")}
            </s-text>
          )}
        </s-stack>
      </s-stack>
      {canSlide && filteredConfig.arrowPosition === "bottom" && (
        <s-stack alignItems="center">
          <Pager
            current={activeStep + 1}
            total={stepCount}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        </s-stack>
      )}
    </s-stack>
  );
}

function Pager({
  current,
  total,
  onPrev,
  onNext,
}: {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <s-stack direction="inline" gap="small-200" alignItems="center">
      <s-clickable
        accessibilityLabel={shopify.i18n.translate("previousProducts")}
        onClick={onPrev}
      >
        <s-icon type="chevron-left" />
      </s-clickable>
      <s-stack accessibilityRole="status">
        <s-text color="subdued" accessibilityVisibility="hidden">
          {`${current}/${total}`}
        </s-text>
        <s-text accessibilityVisibility="exclusive">
          {shopify.i18n.translate("pageStatus", { current, total })}
        </s-text>
      </s-stack>
      <s-clickable
        accessibilityLabel={shopify.i18n.translate("nextProducts")}
        onClick={onNext}
      >
        <s-icon type="chevron-right" />
      </s-clickable>
    </s-stack>
  );
}
