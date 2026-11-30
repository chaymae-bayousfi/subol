
/**
 * Development seed for Subol.
 *
 * Run from backend:
 * npx tsx prisma/seed.ts
 *
 * Creates/updates demo users, destinations, trips,
 * friendships, participants and posts.
 *
 * Does not delete existing data.
 */

import dotenv from 'dotenv';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import * as bcrypt from 'bcrypt';

dotenv.config({
  path: path.resolve(process.cwd(), '../.env'),
});

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL is missing in root .env');
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  try {
    // ==========================================
    // 1. ROLES
    // ==========================================

    const role = await prisma.role.upsert({
      where: { name: 'USER' },
      update: {},
      create: {
        name: 'USER',
        description: 'Regular user',
      },
    });

    await prisma.role.upsert({
      where: { name: 'ADMIN' },
      update: {},
      create: {
        name: 'ADMIN',
        description: 'Platform administrator',
      },
    });

    // ==========================================
    // 2. USERS + PROFILES
    // ==========================================

    const accounts = [
      {
        email: 'test@example.com',
        firstName: 'Salma',
        lastName: 'Amrani',
        userName: 'salma_test',
        location: 'Agadir, Morocco',
        bio: 'Travel enthusiast | Exploring Morocco, one destination at a time. Passionate about hiking, nature and discovering new places.',
        avatarUrl: '',
      },
      {
        email: 'youssef@example.com',
        firstName: 'Youssef',
        lastName: 'Alaoui',
        userName: 'alaou',
        location: 'Marrakech, Morocco',
      },
      {
        email: 'lina@example.com',
        firstName: 'Lina',
        lastName: 'Bennani',
        userName: 'lina_test',
        location: 'Casablanca, Morocco',
      },
      {
        email: 'omar@example.com',
        firstName: 'Omar',
        lastName: 'Idrissi',
        userName: 'omar_test',
        location: 'Rabat, Morocco',
      },
      {
        email: 'fatima.test@example.com',
        firstName: 'Fatima',
        lastName: 'Test',
        userName: 'fatima_test',
        location: 'Morocco',
        bio: 'Test account for chat development',
      },
      {
        email: 'sara.test@example.com',
        firstName: 'Sara',
        lastName: 'Test',
        userName: 'sara_test',
        location: 'Morocco',
        bio: 'Test account for chat development',
      },
    ];

    const users = new Map<string, string>();

    const passwordHash = await bcrypt.hash('Password123!', 10);

    for (const account of accounts) {
      const user = await prisma.user.upsert({
        where: {
          email: account.email,
        },
        update: {},
        create: {
          email: account.email,
          passwordHash,
          roleId: role.id,
        },
      });

      await prisma.profile.upsert({
        where: {
          userId: user.id,
        },
        update: {
          bio: account.bio,
          avatarUrl: account.avatarUrl,
        },
        create: {
          userId: user.id,
          firstName: account.firstName,
          lastName: account.lastName,
          userName: account.userName,
          location: account.location,
          bio: account.bio,
          avatarUrl: account.avatarUrl,
        },
      });

      users.set(account.email, user.id);

      console.log(`User: ${account.email} | ${user.id}`);
    }

    const id = (email: string): string => {
      const value = users.get(email);

      if (!value) {
        throw new Error(`Unknown seed user: ${email}`);
      }

      return value;
    };

    // ==========================================
    // 3. DESTINATIONS
    // ==========================================

    const destinationsData = [
      {
        name: 'Atlas Mountains',
        region: 'High Atlas',
        location: 'High Atlas, Morocco',
        category: 'Mountain Adventure',
        description:
          'Discover breathtaking mountain views and peaceful hiking trails.',
        mainImageUrl: '/images/destinations/atlas-mountains.png',
      },
      {
        name: 'Sahara Desert',
        region: 'Draa-Tafilalet',
        location: 'Merzouga, Morocco',
        category: 'Desert Escape',
        description:
          'Explore golden dunes, beautiful sunsets, and unforgettable desert nights.',
        mainImageUrl: '/images/destinations/sahara.png',
      },
      {
        name: 'Akchour',
        region: 'Tanger-Tetouan-Al Hoceima',
        location: 'Chefchaouen, Morocco',
        category: 'Nature Escape',
        description:
          'Enjoy crystal-clear rivers, green valleys, and stunning waterfalls.',
        mainImageUrl: '/images/destinations/akchour.png',
      },
      {
        name: 'Agadir',
        region: 'Souss-Massa',
        location: 'Agadir, Morocco',
        category: 'Coastal Adventure',
        description: 'Discover the coast and enjoy outdoor activities near Agadir.',
      },
      {
        name: 'Toubkal',
        region: 'Marrakech-Safi',
        location: 'High Atlas, Morocco',
        category: 'Mountain Adventure',
        description: 'A challenging mountain trekking destination.',
      },
      {
        name: 'Ourika Valley',
        region: 'Marrakech-Safi',
        location: 'Ourika, Morocco',
        category: 'Nature Escape',
        description: 'Enjoy mountain scenery and a beautiful valley.',
      },
      {
        name: 'Ifrane',
        region: 'Fes-Meknes',
        location: 'Ifrane, Morocco',
        category: 'Nature Escape',
        description: 'Explore forest trails and discover nature.',
      },
      {
        name: 'Chefchaouen',
        region: 'Tanger-Tetouan-Al Hoceima',
        location: 'Chefchaouen, Morocco',
        category: 'Mountain Escape',
        description: 'Discover the blue city and nearby hiking trails.',
      },
      {
        name: 'Rabat',
        region: 'Rabat-Sale-Kenitra',
        location: 'Rabat, Morocco',
        category: 'Coastal Adventure',
        description: 'Enjoy a relaxing camping experience near the coast.',
      },
      {
        name: 'Dades Valley',
        region: 'Draa-Tafilalet',
        location: 'Dades Valley, Morocco',
        category: 'Mountain Adventure',
        description: 'Explore the dramatic landscapes of Dades Valley.',
      },
      {
        name: 'Beach Makram',
        region: 'North',
        location: 'Rouadi, Al Hoceima',
        category: 'Beach Escape',
        description:
          'A peaceful coastal escape surrounded by the Rif Mountains and Mediterranean Sea.',
      },
      {
        name: 'Fahss Lmahr',
        region: 'North',
        location: 'Tetouan, Village Sadina',
        category: 'Mountain Escape',
        description:
          'Discover green hills, rocky landscapes and beautiful mountain views.',
      },
      {
        name: 'Erg Chebbi',
        region: 'South-East',
        location: 'Merzouga, Erg Chebbi',
        category: 'Desert Adventure',
        description:
          'Explore golden dunes, enjoy camel rides and discover the Sahara Desert.',
      },
    ];

    const destinations = new Map<string, string>();

    for (const data of destinationsData) {
      const existing = await prisma.destination.findFirst({
        where: {
          name: data.name,
        },
      });

      const destination = existing
        ? await prisma.destination.update({
            where: {
              id: existing.id,
            },
            data: {
              mainImageUrl: data.mainImageUrl,
            },
          })
        : await prisma.destination.create({
            data: {
              ...data,
              createdAt: new Date(),
            },
          });

      destinations.set(data.name, destination.id);

      console.log(`Destination: ${destination.name}`);
    }

    const destId = (name: string): string => {
      const value = destinations.get(name);

      if (!value) {
        throw new Error(`Unknown destination: ${name}`);
      }

      return value;
    };

    // ==========================================
    // 4. TRIPS
    // ==========================================

    const tripsData = [
      {
        title: '[Dashboard Demo] Akchour Hiking',
        creator: 'test@example.com',
        destination: 'Akchour',
        start: 10,
        end: 12,
        status: 'PLANNED' as const,
        difficulty: 'INTERMEDIATE' as const,
      },
      {
        title: '[Dashboard Demo] Merzouga Weekend',
        creator: 'test@example.com',
        destination: 'Sahara Desert',
        start: 25,
        end: 28,
        status: 'PLANNED' as const,
        difficulty: 'BEGINNER' as const,
      },
      {
        title: '[Dashboard Demo] Ifrane Memories',
        creator: 'test@example.com',
        destination: 'Atlas Mountains',
        start: -40,
        end: -38,
        status: 'COMPLETED' as const,
        difficulty: 'BEGINNER' as const,
      },
      {
        title: '[Dashboard Demo] Youssef Atlas Adventure',
        creator: 'youssef@example.com',
        destination: 'Atlas Mountains',
        start: 18,
        end: 21,
        status: 'PLANNED' as const,
        difficulty: 'INTERMEDIATE' as const,
      },
    ];

    const tripIds = new Map<string, string>();

    for (const data of tripsData) {
      const creatorId = id(data.creator);

      const existing = await prisma.trip.findFirst({
        where: {
          title: data.title,
          creatorId,
        },
      });

      const fields = {
        description:
          'Development-only trip for dashboard API testing.',
        startDate: daysFromNow(data.start),
        endDate: daysFromNow(data.end),
        status: data.status,
        difficulty: data.difficulty,
        mainDestinationId: destId(data.destination),
      };

      const trip = existing
        ? await prisma.trip.update({
            where: {
              id: existing.id,
            },
            data: fields,
          })
        : await prisma.trip.create({
            data: {
              ...fields,
              title: data.title,
              creatorId,
            },
          });

      tripIds.set(data.title, trip.id);

      console.log(`Trip: ${trip.title}`);
    }

    // ==========================================
    // 5. TRIP PARTICIPANTS
    // ==========================================

    const joinedTripId = tripIds.get(
      '[Dashboard Demo] Youssef Atlas Adventure',
    );

    if (!joinedTripId) {
      throw new Error('Missing demo trip');
    }

    await prisma.tripParticipant.upsert({
      where: {
        userId_tripId: {
          userId: id('test@example.com'),
          tripId: joinedTripId,
        },
      },
      update: {
        status: 'ACCEPTED',
      },
      create: {
        userId: id('test@example.com'),
        tripId: joinedTripId,
        status: 'ACCEPTED',
      },
    });

    // ==========================================
    // 6. FRIENDSHIPS
    // ==========================================

    const friends = [
      {
        sender: 'test@example.com',
        receiver: 'youssef@example.com',
      },
      {
        sender: 'lina@example.com',
        receiver: 'test@example.com',
      },
      {
        sender: 'test@example.com',
        receiver: 'omar@example.com',
      },
    ];

    for (const friend of friends) {
      await prisma.friendship.upsert({
        where: {
          senderId_receiverId: {
            senderId: id(friend.sender),
            receiverId: id(friend.receiver),
          },
        },
        update: {
          status: 'ACCEPTED',
        },
        create: {
          senderId: id(friend.sender),
          receiverId: id(friend.receiver),
          status: 'ACCEPTED',
        },
      });
    }

    // ==========================================
    // 7. POSTS / SHARED MEMORIES
    // ==========================================

    const posts = [
      '[Dashboard Demo] First hiking memory in Ifrane!',
      '[Dashboard Demo] Looking forward to my next adventure.',
    ];

    for (const content of posts) {
      const existing = await prisma.post.findFirst({
        where: {
          authorId: id('test@example.com'),
          content,
        },
      });

      if (!existing) {
        await prisma.post.create({
          data: {
            authorId: id('test@example.com'),
            content,
          },
        });
      }
    }

    // ==========================================
    // 8. DASHBOARD STATS VERIFICATION
    // ==========================================

    const salmaId = id('test@example.com');

    const ownedOrJoined = {
      OR: [
        {
          creatorId: salmaId,
        },
        {
          participants: {
            some: {
              userId: salmaId,
              status: 'ACCEPTED' as const,
            },
          },
        },
      ],
    };

    const [
      myTrips,
      upcomingTrips,
      myFriends,
      sharedMemories,
    ] = await Promise.all([
      prisma.trip.count({
        where: ownedOrJoined,
      }),

      prisma.trip.count({
        where: {
          AND: [
            ownedOrJoined,
            {
              status: 'PLANNED',
              startDate: {
                gte: new Date(),
              },
            },
          ],
        },
      }),

      prisma.friendship.count({
        where: {
          status: 'ACCEPTED',
          OR: [
            { senderId: salmaId },
            { receiverId: salmaId },
          ],
        },
      }),

      prisma.post.count({
        where: {
          authorId: salmaId,
        },
      }),
    ]);

    console.log('\n=================================');
    console.log('SUBOL SEED COMPLETED');
    console.log('=================================');

    console.log('Test account: test@example.com');
    console.log('Password for NEW accounts: Password123!');

    console.log('Stats:', {
      myTrips,
      upcomingTrips,
      myFriends,
      sharedMemories,
    });

    console.log('Existing non-demo records preserved.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
