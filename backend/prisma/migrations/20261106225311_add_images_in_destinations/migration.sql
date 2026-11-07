/*
  Warnings:

  - You are about to drop the column `imageUrl` on the `Destination` table. All the data in the column will be lost.
  - Added the required column `mainImageUrl` to the `Destination` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Destination" DROP COLUMN "imageUrl",
ADD COLUMN     "mainImageUrl" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "DestinationImage" (
    "id" UUID NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "destinationId" UUID NOT NULL,

    CONSTRAINT "DestinationImage_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "DestinationImage" ADD CONSTRAINT "DestinationImage_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE CASCADE ON UPDATE CASCADE;
