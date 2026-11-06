/*
  Warnings:

  - Added the required column `mainDestinationId` to the `Trip` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "mainDestinationId" UUID NOT NULL;

-- CreateIndex
CREATE INDEX "Trip_mainDestinationId_idx" ON "Trip"("mainDestinationId");

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_mainDestinationId_fkey" FOREIGN KEY ("mainDestinationId") REFERENCES "Destination"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
