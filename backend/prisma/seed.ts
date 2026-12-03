
import dotenv from 'dotenv';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, TripDifficulty } from '../src/generated/prisma/client.js';
import * as bcrypt from 'bcrypt';

dotenv.config({
  path: path.resolve(process.cwd(), '../.env'),
});

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL is missing. Check your .env file.');
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    // 1. Create roles
    const userRole = await prisma.role.upsert({
      where: { name: 'USER' },
      update: {},
      create: { name: 'USER' },
    });

    const adminRole = await prisma.role.upsert({
      where: { name: 'ADMIN' },
      update: {},
      create: { name: 'ADMIN' },
    });

    console.log('Roles created.');

    // 2. Create users
    const defaultPassword = 'Password123!';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const usersData = [
      {
        email: 'admin@subol.test',
        userName: 'subol_admin',
        firstName: 'Subol',
        lastName: 'Admin',
        roleId: adminRole.id,
      },
      {
        email: 'fatima@subol.test',
        userName: 'fatima',
        firstName: 'Fatima',
        lastName: 'Amrani',
        roleId: userRole.id,
      },
      {
        email: 'sara@subol.test',
        userName: 'sara',
        firstName: 'Sara',
        lastName: 'Bennani',
        roleId: userRole.id,
      },
      {
        email: 'salma@subol.test',
        userName: 'salma',
        firstName: 'Salma',
        lastName: 'Idrissi',
        roleId: userRole.id,
      },
      {
        email: 'youssef@subol.test',
        userName: 'youssef',
        firstName: 'Youssef',
        lastName: 'Alaoui',
        roleId: userRole.id,
      },
      {
        email: 'lina@subol.test',
        userName: 'lina',
        firstName: 'Lina',
        lastName: 'Fassi',
        roleId: userRole.id,
      },
      {
        email: 'omar@subol.test',
        userName: 'omar',
        firstName: 'Omar',
        lastName: 'Tazi',
        roleId: userRole.id,
      },
    ];

    for (const userData of usersData) {
      const user = await prisma.user.upsert({
        where: { email: userData.email },
        update: {
          passwordHash,
          roleId: userData.roleId,
          isActive: true,
        },
        create: {
          email: userData.email,
          passwordHash,
          roleId: userData.roleId,
          isActive: true,
        },
      });

      await prisma.profile.upsert({
        where: { userId: user.id },
        update: {
          firstName: userData.firstName,
          lastName: userData.lastName,
        },
        create: {
          userId: user.id,
          userName: userData.userName,
          firstName: userData.firstName,
          lastName: userData.lastName,
        },
      });

      console.log(`User created/updated: ${userData.email}`);
    }

    // 3. Create activities
    const activitiesData = [
      {
        name: 'Hiking',
        description: 'Explore mountain trails on foot.',
        category: 'Adventure',
        difficulty: TripDifficulty.BEGINNER,
      },
      {
        name: 'Camping',
        description: 'Spend a night outdoors in nature.',
        category: 'Outdoor',
        difficulty: TripDifficulty.BEGINNER,
      },
      {
        name: 'Trekking',
        description: 'Long-distance walking through natural landscapes.',
        category: 'Adventure',
        difficulty: TripDifficulty.INTERMEDIATE,
      },
      {
        name: 'Swimming',
        description: 'Enjoy swimming in natural water.',
        category: 'Water',
        difficulty: TripDifficulty.BEGINNER,
      },
      {
        name: 'Climbing',
        description: 'Climb natural rock formations.',
        category: 'Adventure',
        difficulty: TripDifficulty.EXPERT,
      },
      {
        name: 'Photography',
        description: 'Capture beautiful natural landscapes.',
        category: 'Leisure',
        difficulty: TripDifficulty.BEGINNER,
      },
      {
        name: 'Camel Riding',
        description: 'Discover desert landscapes on camelback.',
        category: 'Adventure',
        difficulty: TripDifficulty.BEGINNER,
      },
      {
        name: 'Kayaking',
        description: 'Explore rivers and lakes by kayak.',
        category: 'Water',
        difficulty: TripDifficulty.INTERMEDIATE,
      },
    ];

    const activities: Record<string, string> = {};

    for (const activityData of activitiesData) {
      let activity = await prisma.activity.findFirst({
        where: { name: activityData.name },
      });

      if (!activity) {
        activity = await prisma.activity.create({
          data: activityData,
        });
      }

      activities[activityData.name] = activity.id;
    }

    console.log('Activities created.');

    // 4. Create destinations
    const destinationsData = [
      {
        name: 'Imlil',
        description:
          'A beautiful mountain village in the High Atlas, known for hiking and mountain adventures.',
        region: 'Marrakech-Safi',
        location: 'Al Haouz',
        category: 'Mountain',
        season: 'Spring and Summer',
        duration: '2-3 days',
        difficulty: TripDifficulty.INTERMEDIATE,
        latitude: 31.1376,
        longitude: -7.9219,
        activityNames: ['Hiking', 'Camping', 'Trekking', 'Photography'],
      },
      {
        name: 'Merzouga Desert',
        description:
          'Discover the golden dunes of the Sahara and enjoy a unique desert experience.',
        region: 'Draa-Tafilalet',
        location: 'Errachidia',
        category: 'Desert',
        season: 'Autumn and Winter',
        duration: '2-3 days',
        difficulty: TripDifficulty.BEGINNER,
        latitude: 31.0802,
        longitude: -4.0134,
        activityNames: ['Camping', 'Camel Riding', 'Photography'],
      },
      {
        name: 'Akchour',
        description:
          'Explore beautiful waterfalls, rivers, and green mountain landscapes.',
        region: 'Tanger-Tetouan-Al Hoceima',
        location: 'Chefchaouen',
        category: 'Waterfall',
        season: 'Spring and Summer',
        duration: '1-2 days',
        difficulty: TripDifficulty.BEGINNER,
        latitude: 35.1833,
        longitude: -5.1667,
        activityNames: ['Hiking', 'Swimming', 'Photography'],
      },
      {
        name: 'Ouzoud Waterfalls',
        description:
          'Visit one of Morocco’s most impressive waterfalls surrounded by nature.',
        region: 'Beni Mellal-Khenifra',
        location: 'Azilal',
        category: 'Waterfall',
        season: 'Spring and Summer',
        duration: '1 day',
        difficulty: TripDifficulty.BEGINNER,
        latitude: 32.015,
        longitude: -6.7193,
        activityNames: ['Hiking', 'Swimming', 'Photography'],
      },
      {
        name: 'Legzira Beach',
        description:
          'Enjoy the Atlantic coast, impressive rock arches, and beautiful ocean views.',
        region: 'Souss-Massa',
        location: 'Sidi Ifni',
        category: 'Beach',
        season: 'Spring and Summer',
        duration: '1-2 days',
        difficulty: TripDifficulty.BEGINNER,
        latitude: 29.4547,
        longitude: -10.115,
        activityNames: ['Swimming', 'Camping', 'Photography'],
      },
    ];

    for (const destinationData of destinationsData) {
      const { activityNames, ...destinationFields } = destinationData;

      let destination = await prisma.destination.findFirst({
        where: { name: destinationData.name },
      });

      if (!destination) {
        destination = await prisma.destination.create({
          data: destinationFields,
        });
      }

      for (const activityName of activityNames) {
        const activityId = activities[activityName];

        if (!activityId) {
          throw new Error(`Activity not found: ${activityName}`);
        }

        await prisma.destinationActivity.upsert({
          where: {
            destinationId_activityId: {
              destinationId: destination.id,
              activityId,
            },
          },
          update: {},
          create: {
            destinationId: destination.id,
            activityId,
          },
        });
      }

      console.log(`Destination created/updated: ${destination.name}`);
    }

    console.log('Seed completed successfully!');
    console.log('Admin email: admin@subol.test');
    console.log('Admin password: Password123!');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Seed error:', error);
  process.exit(1);
});
