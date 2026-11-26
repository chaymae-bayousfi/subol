/*
  Warnings:

  - You are about to drop the column `communityId` on the `Post` table. All the data in the column will be lost.
  - You are about to drop the column `communityId` on the `Trip` table. All the data in the column will be lost.
  - You are about to drop the `Community` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CommunityMember` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Community" DROP CONSTRAINT "Community_creatorId_fkey";

-- DropForeignKey
ALTER TABLE "CommunityMember" DROP CONSTRAINT "CommunityMember_communityId_fkey";

-- DropForeignKey
ALTER TABLE "CommunityMember" DROP CONSTRAINT "CommunityMember_userId_fkey";

-- DropForeignKey
ALTER TABLE "Post" DROP CONSTRAINT "Post_communityId_fkey";

-- DropForeignKey
ALTER TABLE "Trip" DROP CONSTRAINT "Trip_communityId_fkey";

-- DropIndex
DROP INDEX "Post_communityId_idx";

-- AlterTable
ALTER TABLE "Post" DROP COLUMN "communityId";

-- AlterTable
ALTER TABLE "Trip" DROP COLUMN "communityId";

-- DropTable
DROP TABLE "Community";

-- DropTable
DROP TABLE "CommunityMember";

-- DropEnum
DROP TYPE "CommunityRequestStatus";

-- DropEnum
DROP TYPE "CommunityRole";
