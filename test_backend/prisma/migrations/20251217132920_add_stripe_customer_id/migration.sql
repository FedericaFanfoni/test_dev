/*
  Warnings:

  - Made the column `customerId` on table `Customer` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Customer" ALTER COLUMN "customerId" SET NOT NULL;
