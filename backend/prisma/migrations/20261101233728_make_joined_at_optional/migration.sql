/*
  Warnings:

  - You are about to drop the column `requesteddAt` on the `TripParticipant` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "CommunityMember" ADD COLUMN     "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "joinedAt" DROP NOT NULL,
ALTER COLUMN "joinedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "TripParticipant" DROP COLUMN "requesteddAt",
ADD COLUMN     "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
