/*
  Warnings:

  - You are about to drop the `low_stock` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `zero_stock` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "StockAlertStatus" AS ENUM ('LOW_STOCK', 'ZERO_STOCK');

-- DropTable
DROP TABLE "low_stock";

-- DropTable
DROP TABLE "zero_stock";

-- CreateTable
CREATE TABLE "inventory_stock_alert" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "shopName" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "inventoryItemId" TEXT NOT NULL,
    "locationIds" JSONB NOT NULL,
    "inventoryQty" INTEGER NOT NULL,
    "lowStockThreshold" INTEGER NOT NULL,
    "status" "StockAlertStatus" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_stock_alert_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "inventory_stock_alert_shopId_idx" ON "inventory_stock_alert"("shopId");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_stock_alert_shopId_variantId_key" ON "inventory_stock_alert"("shopId", "variantId");
