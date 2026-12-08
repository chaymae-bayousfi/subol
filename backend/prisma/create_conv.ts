import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const user1 = "75cd0340-f991-4967-ba14-4473ab1ed1e5";
  const user2 = "eca8303a-d85f-4c5c-bd8b-5a1b54986e2a";

  // 1. Create or find the direct conversation
  const directKey = [user1, user2].sort().join(":");

  const conversation = await prisma.conversation.upsert({
    where: { directKey },
    update: {},
    create: {
      type: "DIRECT",
      directKey,
      members: {
        create: [
          { userId: user1 },
          { userId: user2 },
        ],
      },
    },
  });

  // 2. Create messages
  const messages = await prisma.message.createMany({
    data: [
      {
        conversationId: conversation.id,
        senderId: user1,
        content: "Hey! How are you?",
      },
      {
        conversationId: conversation.id,
        senderId: user2,
        content: "I'm good, thank you! How about you?",
      },
      {
        conversationId: conversation.id,
        senderId: user1,
        content: "I'm doing great!",
      },
      {
        conversationId: conversation.id,
        senderId: user2,
        content: "That's wonderful!",
      },
    ],
  });

  console.log("Conversation created:", conversation.id);
  console.log("Messages created:", messages.count);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });