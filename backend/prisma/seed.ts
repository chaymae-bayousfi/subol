
import dotenv from 'dotenv';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import * as bcrypt from 'bcrypt';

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
    // 1. Create the USER role if it doesn't exist.
    const role = await prisma.role.upsert({
      where: { name: 'USER' },
      update: {},
      create: {
        name: 'USER',
        description: 'Regular test user',
      },
    });

    await prisma.role.upsert({
        where: {name: 'ADMIN'},
        update: {},
        create: {
            name: 'ADMIN',
            description: 'Platform administrator',
        },
    });
    
    // 2. Define two test users.
    const testUsers = [
      {
        email: 'fatima.test@example.com',
        password: 'Password123!',
        firstName: 'Fatima',
        lastName: 'Test',
        userName: 'fatima_test',
      },
      {
        email: 'sara.test@example.com',
        password: 'Password123!',
        firstName: 'Sara',
        lastName: 'Test',
        userName: 'sara_test',
      },
    ];

    // 3. Create users and their profiles.
    for (const testUser of testUsers) {
      const passwordHash = await bcrypt.hash(testUser.password, 10);

      const user = await prisma.user.upsert({
        where: { email: testUser.email },
        update: {},
        create: {
          email: testUser.email,
          passwordHash,
          roleId: role.id,
        },
      });

      const profile = await prisma.profile.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          firstName: testUser.firstName,
          lastName: testUser.lastName,
          userName: testUser.userName,
          bio: 'Test account for chat development',
          location: 'Morocco',
        },
      });

      console.log(`Created/Found: ${user.email}`);
      console.log(`User ID: ${user.id}`);
      console.log(`Username: ${profile.userName}\n`);
    }

    console.log('Both test accounts are ready!');
    console.log('Password for both: Password123!');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});

