-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NotificationType" ADD VALUE 'TRIP_JOIN_REQUEST';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_JOIN_REQUEST_APPROVED';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_JOIN_REQUEST_REJECTED';
ALTER TYPE "NotificationType" ADD VALUE 'POST_LIKED';
ALTER TYPE "NotificationType" ADD VALUE 'POST_COMMENTED';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_PARTICIPANT_LEFT';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_PARTICIPANT_REMOVED';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_UPDATED';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_ITINERARY_UPDATED';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_POST';
