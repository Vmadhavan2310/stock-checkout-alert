export type StockAlertType = {
  enabled: boolean;
  lowStockThreshold: number;
  showExactQuantity: boolean;
  allowRemove: boolean;
  lowStockMessage: string;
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

export type CheckoutConfigType = {
  stockAlert: StockAlertType;
  upsell: SmartUpsellType;
};

export type ShopifyProduct = {
  id: string;
  title: string;
  featuredMedia?: {
    preview?: {
      image?: {
        url: string;
        altText?: string | null;
      } | null;
    } | null;
  } | null;
  priceRangeV2: {
    minVariantPrice: {
      amount: string;
    };
  };
};

export type ShopifyProductUpsell = ShopifyProduct & {
  variants: {
    nodes: {
      id: string;
      price: string;
      title: string;
    }[];
  };
};

export type PreviewProduct = {
  id: string;
  title: string;
  image: string;
  price: string;
  status: "low-stock" | "out-of-stock";
};

export type UpsellPreviewProduct = {
  productTitle: string;
  image: string;
  variantTitle: string;
  price: string;
};

export type LocationType = {
  id: string;
  name: string;
  isActive: boolean;
  fulfillsOnlineOrders: boolean;
}[];

export type BooleanKeys<T> = {
  [Key in keyof T]-?: T[Key] extends boolean ? Key : never;
}[keyof T];

export type ToggleRowProps<T> = {
  title: string;
  description: string;
  heading?: boolean;
  icon?: string;
  enabled: boolean;
  toggleKey: BooleanKeys<T>;
  handleToggle: (key: BooleanKeys<T>, value: boolean) => void;
};

export type StockAlertsProps = {
  stockAlert: StockAlertType;
  locations: LocationType;
  updateStockAlert: (
    update: (previous: StockAlertType) => StockAlertType,
  ) => void;
};

export type SmartUpsellProps = {
  smartUpsell: SmartUpsellType;
  updateSmartUpsell: (
    update: (previous: SmartUpsellType) => SmartUpsellType,
  ) => void;
  currencyCode: string;
};

export type CheckoutPreviewProps = {
  stockAlert: StockAlertType;
  previewProducts: PreviewProduct[];
};

export type UpsellPreviewProps = {
  smartUpsell: SmartUpsellType;
  previewProducts: UpsellPreviewProduct[];
};

export type InventoryLocationProps = {
  locations: LocationType;
};

export type ProductListItemProps = {
  product: ManualUpsellProductType;
  index: number;
  count: number;
  handleRemove: (id: string) => void;
  onDragStart: (index: number) => void;
  onDragEnter: (index: number) => void;
  onDragEnd: () => void;
  isDragging?: boolean;
};

export type ActivityType = {
  time: string;
  text: string;
};
