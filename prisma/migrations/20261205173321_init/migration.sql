/*
  Warnings:

  - Added the required column `inventoryItemId` to the `zero_stock` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "zero_stock" ADD COLUMN     "inventoryItemId" TEXT NOT NULL;
