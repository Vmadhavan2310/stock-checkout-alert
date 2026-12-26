export type InventoryAlert = {
  variantId: string;
  isZeroInventory: boolean;
  isLowInventory: boolean;
  inventoryQty: number;
};

export type CheckoutConfig = {
  stockAlert: {
    enabled: boolean;
    lowStockThreshold: number;
    showExactQuantity: boolean;
    allowRemove: boolean;
    lowStockMessage: string;
  };
  upsell: { enabled: boolean };
};

export interface StockProfileData {
  shop: {
    id: string;
    metafield: {
      jsonValue: { stockAlert?: { lowStockThreshold?: number } } | null;
    } | null;
  };
  productVariant: {
    id: string;
    inventoryPolicy: string;
    product: { id: string };
    deliveryProfile: {
      id: string;
      name: string;
      profileLocationGroups: StockProfileLocationGroup[];
    };
    inventoryItem: {
      id: string;
      tracked: boolean;
      inventoryLevels: {
        nodes: StockProfileInventoryLevel[];
        pageInfo: StockProfilePageInfo;
      };
    };
  };
}

export interface StockProfileLocationGroup {
  locationGroup: {
    locations: {
      nodes: StockProfileLocation[];
      pageInfo: StockProfilePageInfo;
    };
  };
}

export interface StockProfileLocation {
  id: string;
  name: string;
  isActive: boolean;
  fulfillsOnlineOrders: boolean;
}

export interface StockProfileInventoryLevel {
  location: {
    id: string;
  };
  quantities: {
    name: string;
    quantity: number;
  }[];
}

export interface StockProfilePageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}