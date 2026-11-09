/**
 * Dashboard-only development seed for Subol.
 * Run from backend/: npx tsx prisma/seed-dashboard.ts
 * Does not delete existing data. Uses distinctive [Dashboard Demo] records.
 */
import dotenv from 'dotenv';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import * as bcrypt from 'bcrypt';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is missing in root .env');

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const role = await prisma.role.upsert({
      where: { name: 'USER' },
      update: {},
      create: { name: 'USER', description: 'Regular user' },
    });

    const accounts = [
      { email: 'test@example.com', firstName: 'Salma', lastName: 'Amrani', userName: 'salma_test', location: 'Agadir, Morocco' },
      { email: 'youssef@example.com', firstName: 'Youssef', lastName: 'Alaoui', userName: 'youssef_test', location: 'Marrakech, Morocco' },
      { email: 'lina@example.com', firstName: 'Lina', lastName: 'Bennani', userName: 'lina_test', location: 'Casablanca, Morocco' },
      { email: 'omar@example.com', firstName: 'Omar', lastName: 'Idrissi', userName: 'omar_test', location: 'Rabat, Morocco' },
      { email: 'fatima.test@example.com', firstName: 'Fatima', lastName: 'Test', userName: 'fatima_test', location: 'Morocco' },
      { email: 'sara.test@example.com', firstName: 'Sara', lastName: 'Test', userName: 'sara_test', location: 'Morocco' },
    ];
    const users = new Map<string, string>();
    const passwordHash = await bcrypt.hash('Password123!', 10);
    for (const account of accounts) {
      const user = await prisma.user.upsert({
        where: { email: account.email },
        update: {}, // never overwrite existing passwords
        create: { email: account.email, passwordHash, roleId: role.id },
      });
      await prisma.profile.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id, firstName: account.firstName, lastName: account.lastName,
          userName: account.userName, location: account.location,
          bio: 'Subol dashboard demo account',
        },
      });
      users.set(account.email, user.id);
      console.log(`User: ${account.email} | ${user.id}`);
    }
    const id = (email: string): string => {
      const value = users.get(email);
      if (!value) throw new Error(`Unknown seed user: ${email}`);
      return value;
    };

    // Demo images are served by Vite from frontend/public/images/destinations/.
    // Database stores URL paths, not the image bytes.
    const destinationsData = [
      {
        name: '[Dashboard Demo] Atlas Mountains',
        region: 'High Atlas',
        location: 'High Atlas, Morocco',
        category: 'Mountain Adventure',
        description: 'Discover breathtaking mountain views and peaceful hiking trails.',
        mainImageUrl: '/images/destinations/atlas-mountains.png',
      },
      {
        name: '[Dashboard Demo] Sahara Desert',
        region: 'Draa-Tafilalet',
        location: 'Merzouga, Morocco',
        category: 'Desert Escape',
        description: 'Explore golden dunes, beautiful sunsets, and unforgettable desert nights.',
        mainImageUrl: '/images/destinations/sahara.png',
      },
      {
        name: '[Dashboard Demo] Akchour',
        region: 'Tanger-Tetouan-Al Hoceima',
        location: 'Chefchaouen, Morocco',
        category: 'Nature Escape',
        description: 'Enjoy crystal-clear rivers, green valleys, and stunning waterfalls.',
        mainImageUrl: '/images/destinations/akchour.png',
      },
    ];
    const destinations = new Map<string, string>();
    for (const data of destinationsData) {
      const existing = await prisma.destination.findFirst({ where: { name: data.name } });
      // Refresh createdAt ONLY for our demo destinations so the current
      // getFeaturedDestinations() query (newest 3) selects these demo cards.
      // This is a development-only workaround, not a production featured policy.
      const fields = { ...data, createdAt: new Date() };
      const destination = existing
        ? await prisma.destination.update({ where: { id: existing.id }, data: fields })
        : await prisma.destination.create({ data: fields });
      destinations.set(data.name, destination.id);
    }
    const destId = (name: string): string => {
      const value = destinations.get(`[Dashboard Demo] ${name}`);
      if (!value) throw new Error(`Unknown destination ${name}`);
      return value;
    };

    // Two future trips created by Salma, one completed trip, one future trip created by Youssef.
    const tripsData = [
      { title: '[Dashboard Demo] Akchour Hiking', creator: 'test@example.com', destination: 'Akchour', start: 10, end: 12, status: 'PLANNED' as const, difficulty: 'INTERMEDIATE' as const },
      { title: '[Dashboard Demo] Merzouga Weekend', creator: 'test@example.com', destination: 'Sahara Desert', start: 25, end: 28, status: 'PLANNED' as const, difficulty: 'BEGINNER' as const },
      { title: '[Dashboard Demo] Ifrane Memories', creator: 'test@example.com', destination: 'Atlas Mountains', start: -40, end: -38, status: 'COMPLETED' as const, difficulty: 'BEGINNER' as const },
      { title: '[Dashboard Demo] Youssef Atlas Adventure', creator: 'youssef@example.com', destination: 'Atlas Mountains', start: 18, end: 21, status: 'PLANNED' as const, difficulty: 'INTERMEDIATE' as const },
    ];
    const tripIds = new Map<string, string>();
    for (const data of tripsData) {
      const creatorId = id(data.creator);
      const existing = await prisma.trip.findFirst({ where: { title: data.title, creatorId } });
      const fields = {
        description: 'Development-only trip for dashboard API testing.',
        startDate: daysFromNow(data.start), endDate: daysFromNow(data.end),
        status: data.status, difficulty: data.difficulty,
        mainDestinationId: destId(data.destination),
      };
      const trip = existing
        ? await prisma.trip.update({ where: { id: existing.id }, data: fields })
        : await prisma.trip.create({ data: { ...fields, title: data.title, creatorId } });
      tripIds.set(data.title, trip.id);
    }

    const joinedTripId = tripIds.get('[Dashboard Demo] Youssef Atlas Adventure');
    if (!joinedTripId) throw new Error('Missing demo trip');
    await prisma.tripParticipant.upsert({
      where: { userId_tripId: { userId: id('test@example.com'), tripId: joinedTripId } },
      update: { status: 'ACCEPTED' },
      create: { userId: id('test@example.com'), tripId: joinedTripId, status: 'ACCEPTED' },
    });

    // Friendships in both directions to exercise sender/receiver handling.
    const friends = [
      { sender: 'test@example.com', receiver: 'youssef@example.com' },
      { sender: 'lina@example.com', receiver: 'test@example.com' },
      { sender: 'test@example.com', receiver: 'omar@example.com' },
    ];
    for (const friend of friends) {
      await prisma.friendship.upsert({
        where: { senderId_receiverId: { senderId: id(friend.sender), receiverId: id(friend.receiver) } },
        update: { status: 'ACCEPTED' },
        create: { senderId: id(friend.sender), receiverId: id(friend.receiver), status: 'ACCEPTED' },
      });
    }

    // Two text posts. Files are optional in the Prisma Post model.
    const posts = [
      '[Dashboard Demo] First hiking memory in Ifrane!',
      '[Dashboard Demo] Looking forward to my next adventure.',
    ];
    for (const content of posts) {
      const existing = await prisma.post.findFirst({ where: { authorId: id('test@example.com'), content } });
      if (!existing) await prisma.post.create({ data: { authorId: id('test@example.com'), content } });
    }

    const salmaId = id('test@example.com');
    const ownedOrJoined = { OR: [
      { creatorId: salmaId },
      { participants: { some: { userId: salmaId, status: 'ACCEPTED' as const } } },
    ] };
    const [myTrips, upcomingTrips, myFriends, sharedMemories] = await Promise.all([
      prisma.trip.count({ where: ownedOrJoined }),
      prisma.trip.count({ where: { AND: [ownedOrJoined, { status: 'PLANNED', startDate: { gte: new Date() } }] } }),
      prisma.friendship.count({ where: { status: 'ACCEPTED', OR: [{ senderId: salmaId }, { receiverId: salmaId }] } }),
      prisma.post.count({ where: { authorId: salmaId } }),
    ]);
    console.log('\nDashboard test account: test@example.com');
    console.log('Password for NEW accounts only: Password123!');
    console.log('Stats:', { myTrips, upcomingTrips, myFriends, sharedMemories });
    console.log('Seed completed. Existing non-demo records are preserved.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => { console.error('Dashboard seed failed:', error); process.exitCode = 1; });
