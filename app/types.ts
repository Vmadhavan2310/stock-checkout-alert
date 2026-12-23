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
  hasOnlyDefaultVariant: boolean;
  image: string | null;
  variantId: string;
  variantTitle?: string;
  isAvailable: boolean;
  inventory: number;
  price: number | string;
  compare_at_price: number | string;
};

export type SmartUpsellType = {
  enabled: boolean;
  title: string;
  maxProducts: number;
  source: "related" | "complementary" | "manual";
  fallbackToRelated: boolean;
  manualProducts: ManualUpsellProductType[];
  manualDisplay?: "soldOut" | "always";
  hideUnavailable: boolean;
  removeAfterAdd: boolean;
  layout: "grid" | "column" | "row";
  arrowPosition: "top" | "bottom"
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
  locationTotal: number;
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
export type UpsellLayout = "grid" | "column" | "row";

export type LayoutPickerPropTypes = {
  smartUpsell: SmartUpsellType;
  updateSmartUpsell: (
    update: (previous: SmartUpsellType) => SmartUpsellType
  ) => void;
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
  locationTotal: number;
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

export type InventoryLevelPayload = {
  inventory_item_id: string;
  location_id: string;
  available: number;
  updated_at: string;
  admin_graphql_api_id: string;
};

interface ProfileLocation {
  id: string;
  name?: string;
  isActive: boolean;
  fulfillsOnlineOrders: boolean;
}

interface ProfileLocationGroup {
  locationGroup?: {
    locations?: {
      nodes?: ProfileLocation[];
    };
  };
}

export interface ShopData {
  inventoryItem?: {
    variant?: {
      deliveryProfile?: {
        profileLocationGroups?: ProfileLocationGroup[];
      };
    };
  };
}

interface InventoryLevel {
  location: {
    id: string;
  };
  quantities: {
    name: string;
    quantity: number;
  }[];
}

export interface InventoryData {
  inventoryItem?: {
    variant?: {
      inventoryItem?: {
        inventoryLevels?: {
          nodes?: InventoryLevel[];
        };
      };
    };
  };
}

export interface StockAlertInput {
  shopId: string;
  shopName: string;
  variantId: string;
  productId: string;
  inventoryItemId: string;
  inventoryQty: number;
  lowStockThreshold: number;
  updatedAt: Date;
}

export interface ActiveProfileLocation {
  id: string;
  name?: string;
  isActive: boolean;
  fulfillsOnlineOrders: boolean;
}

export interface ActiveProfileLocationGroup {
  locationGroup?: {
    locations?: {
      nodes?: ActiveProfileLocation[];
    };
  };
}

export interface ActiveProfileShopData {
  productVariant?: {
    id: string;
    deliveryProfile?: {
      id: string;
      name?: string;
      profileLocationGroups?: ActiveProfileLocationGroup[];
    };
  };
}

export interface ProfileInventoryData {
  productVariant?: {
    inventoryItem?: {
      inventoryLevels?: {
        nodes?: {
          location: {
            id: string;
          };
          quantities: {
            name: string;
            quantity: number;
          }[];
        }[];
      };
    };
  };
}