
import dotenv from 'dotenv';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import * as bcrypt from 'bcrypt';

// Load environment variables
dotenv.config({
  path: path.resolve(process.cwd(), '../.env'),
});

// Initialize Prisma
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting database seed...');

  // ==========================================
  // 1. CREATE OR GET USER ROLE
  // ==========================================

  const userRole = await prisma.role.upsert({
    where: {
      name: 'USER',
    },
    update: {},
    create: {
      name: 'USER',
      description: 'Regular platform user',
    },
  });

  console.log('USER role ready.');

  // ==========================================
  // 2. CREATE TEST USERS DATA
  // ==========================================

  // All test users will share this password.
  // This is only for local development.
  const passwordHash = await bcrypt.hash('Test1234!', 10);

  const usersData = [
    {
      email: 'test@example.com',
      firstName: 'Salma',
      lastName: 'Test',
      userName: 'salma_test',
      bio: 'Adventure lover and hiking enthusiast.',
      location: 'Morocco',
    },
    {
      email: 'youssef@example.com',
      firstName: 'Youssef',
      lastName: 'Test',
      userName: 'youssef_test',
      bio: 'Mountain explorer and nature lover.',
      location: 'Marrakech, Morocco',
    },
    {
      email: 'lina@example.com',
      firstName: 'Lina',
      lastName: 'Test',
      userName: 'lina_test',
      bio: 'Photography and outdoor adventure enthusiast.',
      location: 'Casablanca, Morocco',
    },
    {
      email: 'omar@example.com',
      firstName: 'Omar',
      lastName: 'Test',
      userName: 'omar_test',
      bio: 'Camping, traveling and discovering new places.',
      location: 'Rabat, Morocco',
    },
  ];

  // ==========================================
  // 3. CREATE OR GET USERS AND PROFILES
  // ==========================================

  const users = [];

  for (const userData of usersData) {
    const user = await prisma.user.upsert({
      where: {
        email: userData.email,
      },
      update: {},
      create: {
        email: userData.email,
        passwordHash,
        roleId: userRole.id,
      },
    });

    // Create or reuse the user's profile.
    await prisma.profile.upsert({
      where: {
        userId: user.id,
      },
      update: {},
      create: {
        userId: user.id,
        firstName: userData.firstName,
        lastName: userData.lastName,
        userName: userData.userName,
        bio: userData.bio,
        location: userData.location,
      },
    });

    users.push(user);

    console.log(
      `User ready: ${userData.email} | ${userData.userName} | ${user.id}`,
    );
  }

  // ==========================================
  // 4. CREATE DESTINATIONS DATA
  // ==========================================

  const destinationsData = [
    {
      name: 'Agadir',
      description:
        'Coastal destination known for its beaches and outdoor activities.',
      region: 'Souss-Massa',
      latitude: 30.4278,
      longitude: -9.5981,
    },
    {
      name: 'Akchour',
      description:
        'Mountain destination known for its waterfalls and hiking trails.',
      region: 'Tangier-Tetouan-Al Hoceima',
      latitude: 35.242,
      longitude: -5.178,
    },
    {
      name: 'Toubkal',
      description:
        'High Atlas mountain destination known for trekking and climbing.',
      region: 'Marrakech-Safi',
      latitude: 31.059,
      longitude: -7.915,
    },
    {
      name: 'Ourika Valley',
      description:
        'Beautiful valley in the High Atlas known for its natural scenery.',
      region: 'Marrakech-Safi',
      latitude: 31.336,
      longitude: -7.769,
    },
    {
      name: 'Ifrane',
      description:
        'Mountain town known for its forests, nature and peaceful atmosphere.',
      region: 'Fes-Meknes',
      latitude: 33.5228,
      longitude: -5.1109,
    },
    {
      name: 'Chefchaouen',
      description:
        'Mountain town famous for its blue streets and hiking trails.',
      region: 'Tangier-Tetouan-Al Hoceima',
      latitude: 35.1688,
      longitude: -5.2636,
    },
    {
      name: 'Rabat',
      description:
        'Coastal capital city with beaches and cultural attractions.',
      region: 'Rabat-Sale-Kenitra',
      latitude: 34.0209,
      longitude: -6.8416,
    },
    {
      name: 'Dades Valley',
      description:
        'Valley known for its mountain landscapes and scenic roads.',
      region: 'Draa-Tafilalet',
      latitude: 31.45,
      longitude: -5.95,
    },
  ];

  // ==========================================
  // 5. CREATE OR REUSE DESTINATIONS
  // ==========================================

  const destinations = [];

  for (const destinationData of destinationsData) {
    const existingDestination = await prisma.destination.findFirst({
      where: {
        name: destinationData.name,
        region: destinationData.region,
      },
    });

    let destination;

    if (existingDestination) {
      destination = existingDestination;
      console.log(`Destination already exists: ${destination.name}`);
    } else {
      destination = await prisma.destination.create({
        data: destinationData,
      });

      console.log(`Destination created: ${destination.name}`);
    }

    destinations.push(destination);
  }

  // ==========================================
  // 6. CREATE TRIPS DATA
  // ==========================================

  const tripsData = [
    {
      title: 'Agadir Coastal Adventure',
      description:
        'Enjoy a relaxing coastal adventure with beach activities and exploration.',
      creatorEmail: 'test@example.com',
      destinationName: 'Agadir',
      startDate: '2026-11-10',
      endDate: '2026-11-12',
      maxParticipants: 12,
      status: 'DRAFT',
      difficulty: 'BEGINNER',
    },
    {
      title: 'Akchour Hiking Weekend',
      description:
        'Discover the beautiful waterfalls and hiking trails of Akchour.',
      creatorEmail: 'test@example.com',
      destinationName: 'Akchour',
      startDate: '2026-11-20',
      endDate: '2026-11-22',
      maxParticipants: 10,
      status: 'DRAFT',
      difficulty: 'INTERMEDIATE',
    },
    {
      title: 'Toubkal Mountain Trek',
      description:
        'Challenge yourself with an exciting mountain trekking experience.',
      creatorEmail: 'youssef@example.com',
      destinationName: 'Toubkal',
      startDate: '2026-12-05',
      endDate: '2026-12-07',
      maxParticipants: 8,
      status: 'DRAFT',
      difficulty: 'EXPERT',
    },
    {
      title: 'Ourika Valley Escape',
      description:
        'Explore the beautiful landscapes and nature of Ourika Valley.',
      creatorEmail: 'youssef@example.com',
      destinationName: 'Ourika Valley',
      startDate: '2026-11-15',
      endDate: '2026-11-16',
      maxParticipants: 15,
      status: 'DRAFT',
      difficulty: 'BEGINNER',
    },
    {
      title: 'Ifrane Nature Photography',
      description:
        'Spend a weekend exploring forests and capturing beautiful nature photos.',
      creatorEmail: 'lina@example.com',
      destinationName: 'Ifrane',
      startDate: '2026-11-25',
      endDate: '2026-11-26',
      maxParticipants: 6,
      status: 'DRAFT',
      difficulty: 'BEGINNER',
    },
    {
      title: 'Chefchaouen Trail Discovery',
      description:
        'Discover the mountain trails and natural beauty around Chefchaouen.',
      creatorEmail: 'lina@example.com',
      destinationName: 'Chefchaouen',
      startDate: '2026-12-10',
      endDate: '2026-12-12',
      maxParticipants: 10,
      status: 'DRAFT',
      difficulty: 'INTERMEDIATE',
    },
    {
      title: 'Rabat Beach Camping',
      description:
        'Enjoy a coastal camping experience with friends near Rabat.',
      creatorEmail: 'omar@example.com',
      destinationName: 'Rabat',
      startDate: '2026-11-18',
      endDate: '2026-11-19',
      maxParticipants: 20,
      status: 'DRAFT',
      difficulty: 'BEGINNER',
    },
    {
      title: 'Dades Valley Expedition',
      description:
        'Explore the impressive landscapes and mountains of Dades Valley.',
      creatorEmail: 'omar@example.com',
      destinationName: 'Dades Valley',
      startDate: '2026-12-15',
      endDate: '2026-12-17',
      maxParticipants: 8,
      status: 'DRAFT',
      difficulty: 'EXPERT',
    },
  ] as const;

  // ==========================================
  // 7. CREATE TRIPS AND CONNECT DESTINATIONS
  // ==========================================

  for (const tripData of tripsData) {
    const {
      creatorEmail,
      destinationName,
      startDate,
      endDate,
      ...tripFields
    } = tripData;

    // Find the trip creator.
    const creator = users.find(
      (user) => user.email === creatorEmail,
    );

    if (!creator) {
      console.log(`Creator not found: ${creatorEmail}`);
      continue;
    }

    // Check whether this trip already exists.
    const existingTrip = await prisma.trip.findFirst({
      where: {
        title: tripFields.title,
        creatorId: creator.id,
      },
    });

    if (existingTrip) {
      console.log(`Trip already exists: ${tripFields.title}`);
      continue;
    }

    // Find the destination associated with this trip.
    const destination = destinations.find(
      (item) => item.name === destinationName,
    );

    if (!destination) {
      console.log(`Destination not found: ${destinationName}`);
      continue;
    }

    // Create the trip and connect its required relations.
    const trip = await prisma.trip.create({
      data: {
        ...tripFields,
        startDate: new Date(startDate),
        endDate: new Date(endDate),

        creator: {
          connect: {
            id: creator.id,
          },
        },

        mainDestination: {
          connect: {
            id: destination.id,
          },
        },
      },
    });

    console.log(`Trip created: ${trip.title}`);
  }

  console.log('Database seed completed successfully!');
}

// ==========================================
// 8. RUN SEED AND DISCONNECT
// ==========================================

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
