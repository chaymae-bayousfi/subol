
import dotenv from 'dotenv';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

dotenv.config({
  path: path.resolve(process.cwd(), '../.env'),
});

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL is missing. Check your root .env file.');
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    // 1. Create the role if it doesn't already exist.
    const role = await prisma.role.upsert({
      where: { name: 'USER' },
      update: {},
      create: {
        name: 'USER',
        description: 'Regular test user',
      },
    });

    // 2. Create the user if it doesn't already exist.
    const user = await prisma.user.upsert({
      where: { email: 'test@example.com' },
      update: {},
      create: {
        email: 'test@example.com',
        passwordHash: 'NOT_A_REAL_PASSWORD_HASH',
        roleId: role.id,
      },
    });

    // 3. Create the user's profile if it doesn't already exist.
    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        firstName: 'Test',
        lastName: 'User',
        username: 'testuser',
        bio: 'Test account for the trips API',
        location: 'Morocco',
      },
    });

    console.log('\nTest data is ready!');
    console.log('Role:', role.name);
    console.log('User ID:', user.id);
    console.log('Email:', user.email);
    console.log('Profile username:', profile.username);
    console.log('\nUse this User ID as creatorId when testing POST /trips.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
