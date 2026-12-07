-- CreateTable
CREATE TABLE "zero_stock" (
    "variantId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "zero_stock_pkey" PRIMARY KEY ("variantId")
);
