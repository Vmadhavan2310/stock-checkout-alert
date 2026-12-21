-- CreateEnum
CREATE TYPE "StockAlertStatus" AS ENUM ('LOW_STOCK', 'ZERO_STOCK');

-- CreateEnum
CREATE TYPE "ActivityType" AS ENUM ('LOW_STOCK', 'ZERO_STOCK', 'REPLACED');

-- CreateEnum
CREATE TYPE "UpsellType" AS ENUM ('related', 'complementary', 'manual', 'none');

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "scope" TEXT,
    "expires" TIMESTAMP(3),
    "accessToken" TEXT NOT NULL,
    "userId" BIGINT,
    "firstName" TEXT,
    "lastName" TEXT,
    "email" TEXT,
    "accountOwner" BOOLEAN NOT NULL DEFAULT false,
    "locale" TEXT,
    "collaborator" BOOLEAN DEFAULT false,
    "emailVerified" BOOLEAN DEFAULT false,
    "refreshToken" TEXT,
    "refreshTokenExpires" TIMESTAMP(3),

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_stock_alert" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "shopName" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "inventoryItemId" TEXT NOT NULL,
    "inventoryQty" INTEGER NOT NULL,
    "lowStockThreshold" INTEGER NOT NULL,
    "status" "StockAlertStatus" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_stock_alert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecentActivity" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "shopName" TEXT NOT NULL,
    "type" "ActivityType" NOT NULL,
    "upsell_type" "UpsellType" NOT NULL DEFAULT 'none',
    "variantId" TEXT NOT NULL,
    "productTitle" TEXT NOT NULL,
    "replacedId" TEXT NOT NULL DEFAULT '',
    "replacedTitle" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecentActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "inventory_stock_alert_shopId_idx" ON "inventory_stock_alert"("shopId");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_stock_alert_shopId_variantId_key" ON "inventory_stock_alert"("shopId", "variantId");

-- CreateIndex
CREATE INDEX "RecentActivity_shopId_updatedAt_idx" ON "RecentActivity"("shopId", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "RecentActivity_shopId_type_variantId_replacedId_key" ON "RecentActivity"("shopId", "type", "variantId", "replacedId");
