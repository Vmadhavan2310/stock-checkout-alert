/*
  Warnings:

  - Added the required column `inventoryQty` to the `low_stock` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "low_stock" ADD COLUMN     "inventoryQty" TEXT NOT NULL;
