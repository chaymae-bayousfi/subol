-- AlterTable
ALTER TABLE "Conversation" ADD COLUMN     "imageUrl" TEXT;

-- AlterTable
ALTER TABLE "Destination" ALTER COLUMN "mainImageUrl" DROP NOT NULL;
