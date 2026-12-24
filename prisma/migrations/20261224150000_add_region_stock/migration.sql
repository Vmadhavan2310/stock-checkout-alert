-- CreateEnum
CREATE TYPE "RegionStockStatus" AS ENUM ('ZERO_STOCK', 'LOW_STOCK', 'IN_STOCK');

-- CreateTable
CREATE TABLE "region_stock" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "shopName" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "inventoryItemId" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "marketId" TEXT NOT NULL,
    "totalAvailable" INTEGER NOT NULL,
    "lowStockThreshold" INTEGER NOT NULL,
    "status" "RegionStockStatus" NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "region_stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "region_option_stock" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isCarrierCalculated" BOOLEAN NOT NULL DEFAULT false,
    "optionIds" TEXT[],
    "available" INTEGER NOT NULL,
    "status" "RegionStockStatus" NOT NULL,

    CONSTRAINT "region_option_stock_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "region_stock_shopId_variantId_region_key" ON "region_stock"("shopId", "variantId", "region");

-- CreateIndex
CREATE UNIQUE INDEX "region_option_stock_shopId_variantId_region_name_isCarrierC_key" ON "region_option_stock"("shopId", "variantId", "region", "name", "isCarrierCalculated");

-- AddForeignKey
ALTER TABLE "region_option_stock" ADD CONSTRAINT "region_option_stock_shopId_variantId_region_fkey" FOREIGN KEY ("shopId", "variantId", "region") REFERENCES "region_stock"("shopId", "variantId", "region") ON DELETE CASCADE ON UPDATE CASCADE;

