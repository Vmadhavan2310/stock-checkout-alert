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
  type RecommendedProduct,
} from "./product_recommendations";
import { RowProductUpsell } from "./Components/RowProductUpsell";
import { SingleProductUpsell } from "./Components/SingleProductUpsell";
import { GridProductUpsell } from "./Components/GridProductUpsell";
import { ActivityPayload, reportActivity } from "./utils/reportActivity";

const POLL_INTERVAL_MS = 2000;
const ZERO_PRODUCTS_KEY = "zeroProducts";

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
  hideUnavailable: boolean;
  removeAfterAdd: boolean;
  // Not wired to the admin UI yet; static "grid" until the setting exists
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
    rows: "1fr 1fr",
    Card: GridProductUpsell,
  },
  row: {
    visibleCount: 2,
    paged: false,
    columns: "repeat(2, minmax(300px, 1fr))",
    rows: "1fr",
    Card: RowProductUpsell,
  },
  column: {
    visibleCount: 2,
    paged: true,
    columns: "1fr",
    rows: "auto",
    Card: RowProductUpsell,
  },
} as const;

type OOSProdutType = {
  replacedProduct: ReplacedProductInfo | null;
  recommendationType: RecommendationType;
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
  if (!raw) return initialState;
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

  const [currentIndex, setCurrentIndex] = useState(0);
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loadingVariantId, setLoadingVariantId] = useState<string | null>(null);
  const [outOfStockProducts, setOutOfStockProducts] =
    useState<OOSProdutType | null>(null);

  useEffect(
    () => appMetafields.subscribe(() => setRawConfig(getRawConfig())),
    [appMetafields],
  );

  const total = products.length;
  const { visibleCount, paged, columns, rows, Card } = LAYOUTS[config.layout];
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
      setLoadingVariantId(variantId);
      try {
        const result = await applyCartLinesChange({
          type: "addCartLine",
          merchandiseId: variantId,
          quantity: 1,
        });

        if (result.type !== "success") {
          console.error("Add to cart failed:", result.message);
          return;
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
      } finally {
        setLoadingVariantId(null);
      }
    },
    [applyCartLinesChange, outOfStockProducts],
  );

  useEffect(() => {
    if (!config.enabled) return;

    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;

    async function load() {
      let loaded = false;
      try {
        const {
          source,
          fallbackToRelated,
          manualProducts,
          hideUnavailable,
          maxProducts,
        } = configRef.current;

        const zeroProductsList =
          (await shopify.storage.read<string[]>(ZERO_PRODUCTS_KEY)) ?? [];
        if (stopped) return;
        const { recommended, replacedProduct, recommendationType } =
          await fetchProductRecommendations(query, zeroProductsList, {
            source,
            fallbackToRelated,
            manualProducts,
            hideUnavailable,
            maxProducts,
          });
          console.log(manualProducts, 'manualProducts')
          console.log(recommended, 'recommended')

        if (replacedProduct && Object.keys(replacedProduct).length) {
          setOutOfStockProducts({ recommendationType, replacedProduct });
        }
        if (!stopped && recommended.length) {
          setProducts(recommended);
          loaded = true;
        }
      } catch (error) {
        console.error("Upsell recommendations failed:", error);
      } finally {
        if (!stopped && !loaded) timer = setTimeout(load, POLL_INTERVAL_MS);
      }
    }

    void load();

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [config.enabled, query]);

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
          <s-stack direction="inline" justifyContent="end" alignItems="center">
            <s-clickable onClick={handlePrev}>
              <s-box inlineSize="24px">
                <s-icon type="chevron-left" />
              </s-box>
            </s-clickable>

            <s-text color="subdued">
              {activeStep + 1}/{stepCount}
            </s-text>

            <s-clickable onClick={handleNext}>
              <s-box inlineSize="24px" paddingInlineStart="small-100">
                <s-icon type="chevron-right" />
              </s-box>
            </s-clickable>
          </s-stack>
        )}
      </s-stack>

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
                key={product.id}
                product={product}
                loading={loadingVariantId === getVariantId(product)}
                onAdd={handleATC}
              />
            ))}
          </s-grid>
        </s-scroll-box>
      )}
      {canSlide && filteredConfig.arrowPosition === "bottom" && (
        <s-stack direction="inline" justifyContent="center" alignItems="center">
          <s-clickable onClick={handlePrev}>
            <s-box inlineSize="24px">
              <s-icon type="chevron-left" />
            </s-box>
          </s-clickable>

          <s-text color="subdued">
            {activeStep + 1}/{stepCount}
          </s-text>

          <s-clickable onClick={handleNext}>
            <s-box inlineSize="24px" paddingInlineStart="small-100">
              <s-icon type="chevron-right" />
            </s-box>
          </s-clickable>
        </s-stack>
      )}
    </s-stack>
  );
}
