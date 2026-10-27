/*
  Warnings:

  - Added the required column `displayPriority` to the `Category` table without a default value. This is not possible if the table is not empty.
  - Added the required column `filterPriority` to the `Category` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "displayPriority" INTEGER NOT NULL,
ADD COLUMN     "filterPriority" INTEGER NOT NULL;
