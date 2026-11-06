/*
  Warnings:

  - You are about to drop the column `activity` on the `ItineraryItem` table. All the data in the column will be lost.
  - You are about to drop the column `destination` on the `ItineraryItem` table. All the data in the column will be lost.
  - Added the required column `activityId` to the `ItineraryItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `destinationId` to the `ItineraryItem` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "FileCategory" AS ENUM ('IMAGE', 'DOCUMENT', 'OTHER');

-- AlterTable
ALTER TABLE "File" ADD COLUMN     "category" "FileCategory" NOT NULL DEFAULT 'OTHER';

-- AlterTable
ALTER TABLE "ItineraryItem" DROP COLUMN "activity",
DROP COLUMN "destination",
ADD COLUMN     "activityId" UUID NOT NULL,
ADD COLUMN     "destinationId" UUID NOT NULL;

-- CreateTable
CREATE TABLE "Destination" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "imageUrl" TEXT,
    "region" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "difficulty" "TripDifficulty",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" UUID,

    CONSTRAINT "Destination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Activity" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "difficulty" "TripDifficulty",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Activity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DestinationActivity" (
    "destinationId" UUID NOT NULL,
    "activityId" UUID NOT NULL,

    CONSTRAINT "DestinationActivity_pkey" PRIMARY KEY ("destinationId","activityId")
);

-- CreateIndex
CREATE INDEX "ItineraryItem_destinationId_idx" ON "ItineraryItem"("destinationId");

-- CreateIndex
CREATE INDEX "ItineraryItem_activityId_idx" ON "ItineraryItem"("activityId");

-- AddForeignKey
ALTER TABLE "DestinationActivity" ADD CONSTRAINT "DestinationActivity_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "Activity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DestinationActivity" ADD CONSTRAINT "DestinationActivity_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItineraryItem" ADD CONSTRAINT "ItineraryItem_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItineraryItem" ADD CONSTRAINT "ItineraryItem_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "Activity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
