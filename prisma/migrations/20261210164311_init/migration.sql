-- CreateTable
CREATE TABLE "low_stock" (
    "variantId" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "inventoryItemId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "low_stock_pkey" PRIMARY KEY ("variantId")
);
