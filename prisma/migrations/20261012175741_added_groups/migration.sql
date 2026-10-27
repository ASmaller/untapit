/*
  Warnings:

  - You are about to drop the `beer` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `category` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "beer";

-- DropTable
DROP TABLE "category";

-- CreateTable
CREATE TABLE "Beer" (
    "url" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "brewery" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "abv" DOUBLE PRECISION NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Beer_pkey" PRIMARY KEY ("url")
);

-- CreateTable
CREATE TABLE "Category" (
    "name" TEXT NOT NULL,
    "keywords" TEXT[],

    CONSTRAINT "Category_pkey" PRIMARY KEY ("name")
);

-- CreateTable
CREATE TABLE "Group" (
    "name" TEXT NOT NULL,

    CONSTRAINT "Group_pkey" PRIMARY KEY ("name")
);

-- CreateTable
CREATE TABLE "BeersInGroup" (
    "groupName" TEXT NOT NULL,
    "beerUrl" TEXT NOT NULL,

    CONSTRAINT "BeersInGroup_pkey" PRIMARY KEY ("groupName","beerUrl")
);

-- AddForeignKey
ALTER TABLE "BeersInGroup" ADD CONSTRAINT "BeersInGroup_groupName_fkey" FOREIGN KEY ("groupName") REFERENCES "Group"("name") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BeersInGroup" ADD CONSTRAINT "BeersInGroup_beerUrl_fkey" FOREIGN KEY ("beerUrl") REFERENCES "Beer"("url") ON DELETE RESTRICT ON UPDATE CASCADE;
