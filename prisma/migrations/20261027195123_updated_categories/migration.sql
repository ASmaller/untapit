/*
  Warnings:

  - The primary key for the `Category` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - Added the required column `groupName` to the `Category` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Category" DROP CONSTRAINT "Category_pkey",
ADD COLUMN     "groupName" TEXT NOT NULL,
ADD CONSTRAINT "Category_pkey" PRIMARY KEY ("name", "groupName");

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_groupName_fkey" FOREIGN KEY ("groupName") REFERENCES "Group"("name") ON DELETE RESTRICT ON UPDATE CASCADE;
