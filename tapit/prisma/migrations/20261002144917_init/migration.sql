-- CreateTable
CREATE TABLE "beer" (
    "url" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "brewery" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "abv" DOUBLE PRECISION NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "beer_pkey" PRIMARY KEY ("url")
);

-- CreateTable
CREATE TABLE "category" (
    "name" TEXT NOT NULL,
    "keywords" TEXT[],

    CONSTRAINT "category_pkey" PRIMARY KEY ("name")
);
