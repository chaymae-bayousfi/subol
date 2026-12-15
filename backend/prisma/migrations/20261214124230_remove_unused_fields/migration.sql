
/*
  Warnings:

  - You are about to drop the column `iconUrl` on the `Conversation` table. All the data in the column will be lost.
  - You are about to drop the column `readAt` on the `Message` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Conversation" DROP COLUMN "iconUrl";

-- AlterTable
ALTER TABLE "Message" DROP COLUMN "readAt";
