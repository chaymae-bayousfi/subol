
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
    // 1. Create or reuse the USER role.
    const role = await prisma.role.upsert({
      where: { name: 'USER' },
      update: {},
      create: {
        name: 'USER',
        description: 'Regular test user',
      },
    });

    // 2. Define the test users and their profiles.
    const usersData = [
      {
        email: 'test@example.com',
        passwordHash: 'NOT_A_REAL_PASSWORD_HASH',
        profile: {
          firstName: 'Salma',
          lastName: 'Amrani',
          userName: 'salma_test',
          bio: 'Hiking and discovering Morocco.',
          location: 'Agadir, Morocco',
        },
      },
      {
        email: 'youssef@example.com',
        passwordHash: 'NOT_A_REAL_PASSWORD_HASH',
        profile: {
          firstName: 'Youssef',
          lastName: 'Alaoui',
          userName: 'youssef_test',
          bio: 'Mountain lover and camping enthusiast.',
          location: 'Marrakech, Morocco',
        },
      },
      {
        email: 'lina@example.com',
        passwordHash: 'NOT_A_REAL_PASSWORD_HASH',
        profile: {
          firstName: 'Lina',
          lastName: 'Bennani',
          userName: 'lina_test',
          bio: 'Exploring nature and taking photos.',
          location: 'Casablanca, Morocco',
        },
      },
      {
        email: 'omar@example.com',
        passwordHash: 'NOT_A_REAL_PASSWORD_HASH',
        profile: {
          firstName: 'Omar',
          lastName: 'Idrissi',
          userName: 'omar_test',
          bio: 'Adventure trips and weekend escapes.',
          location: 'Rabat, Morocco',
        },
      },
    ];

    const users = [];

    for (const userData of usersData) {
      const user = await prisma.user.upsert({
        where: { email: userData.email },
        update: {},
        create: {
          email: userData.email,
          passwordHash: userData.passwordHash,
          roleId: role.id,
        },
      });

      const profile = await prisma.profile.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          ...userData.profile,
        },
      });

      users.push({ user, profile });

      console.log(`User: ${user.email} | ${profile.userName} | ${user.id}`);
    }

    // 3. Define trips belonging to different users.
    // Dates are in the future relative to October 2026.
    const tripsData = [
      {
        creatorEmail: 'test@example.com',
        title: 'Agadir Coastal Adventure',
        description: 'Explore the coast, hike, and camp near Agadir.',
        startDate: '2026-11-10T08:00:00.000Z',
        endDate: '2026-11-12T18:00:00.000Z',
        maxParticipants: 12,
        status: 'DRAFT' as const,
        difficulty: 'BEGINNER' as const,
      },
      {
        creatorEmail: 'test@example.com',
        title: 'Akchour Hiking Weekend',
        description: 'Hike the trails and discover the waterfalls.',
        startDate: '2026-11-20T07:00:00.000Z',
        endDate: '2026-11-22T17:00:00.000Z',
        maxParticipants: 10,
        status: 'DRAFT' as const,
        difficulty: 'INTERMEDIATE' as const,
      },
      {
        creatorEmail: 'youssef@example.com',
        title: 'Toubkal Mountain Trek',
        description: 'A challenging mountain trekking adventure.',
        startDate: '2026-12-05T06:00:00.000Z',
        endDate: '2026-12-07T18:00:00.000Z',
        maxParticipants: 8,
        status: 'DRAFT' as const,
        difficulty: 'EXPERT' as const,
      },
      {
        creatorEmail: 'youssef@example.com',
        title: 'Ourika Valley Escape',
        description: 'Enjoy mountain scenery and a weekend outdoors.',
        startDate: '2026-11-15T08:00:00.000Z',
        endDate: '2026-11-16T17:00:00.000Z',
        maxParticipants: 15,
        status: 'DRAFT' as const,
        difficulty: 'BEGINNER' as const,
      },
      {
        creatorEmail: 'lina@example.com',
        title: 'Ifrane Nature Photography',
        description: 'Explore forest trails and photograph nature.',
        startDate: '2026-11-25T08:00:00.000Z',
        endDate: '2026-11-26T17:00:00.000Z',
        maxParticipants: 6,
        status: 'DRAFT' as const,
        difficulty: 'BEGINNER' as const,
      },
      {
        creatorEmail: 'lina@example.com',
        title: 'Chefchaouen Trail Discovery',
        description: 'Discover the blue city and nearby hiking trails.',
        startDate: '2026-12-10T08:00:00.000Z',
        endDate: '2026-12-12T18:00:00.000Z',
        maxParticipants: 10,
        status: 'DRAFT' as const,
        difficulty: 'INTERMEDIATE' as const,
      },
      {
        creatorEmail: 'omar@example.com',
        title: 'Rabat Beach Camping',
        description: 'A relaxed weekend of camping near the coast.',
        startDate: '2026-11-18T09:00:00.000Z',
        endDate: '2026-11-19T17:00:00.000Z',
        maxParticipants: 20,
        status: 'DRAFT' as const,
        difficulty: 'BEGINNER' as const,
      },
      {
        creatorEmail: 'omar@example.com',
        title: 'Dades Valley Expedition',
        description: 'Explore the dramatic landscapes of Dades Valley.',
        startDate: '2026-12-15T07:00:00.000Z',
        endDate: '2026-12-17T18:00:00.000Z',
        maxParticipants: 8,
        status: 'DRAFT' as const,
        difficulty: 'EXPERT' as const,
      },
    ];

    // 4. Create each trip only if it doesn't already exist.
    for (const tripData of tripsData) {
      const creator = users.find(
        (item) => item.user.email === tripData.creatorEmail,
      );

      if (!creator) {
        throw new Error(`Creator not found: ${tripData.creatorEmail}`);
      }

      const existingTrip = await prisma.trip.findFirst({
        where: {
          creatorId: creator.user.id,
          title: tripData.title,
        },
      });

      if (existingTrip) {
        console.log(`Trip already exists: ${tripData.title}`);
        continue;
      }

      const { creatorEmail, ...tripFields } = tripData;

      const trip = await prisma.trip.create({
        data: {
          ...tripFields,
          creatorId: creator.user.id,
          startDate: new Date(tripFields.startDate),
          endDate: new Date(tripFields.endDate),
        },
      });

      console.log(`Trip created: ${trip.title} | ${trip.id}`);
    }

    console.log('\nSeed completed successfully!');
    console.log(`Users: ${users.length}`);
    console.log(`Trips configured: ${tripsData.length}`);
    console.log('\nUse the printed User IDs as creatorId in Postman.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});

