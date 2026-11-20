import dotenv from 'dotenv';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../src/generated/prisma/client.js';

import * as bcrypt from 'bcrypt';

// Load .env from the backend project root.

// If your .env is one directory above the backend, change this to:

// dotenv.config({ path: path.resolve(process.cwd(), '../.env') });

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {

  throw new Error('DATABASE_URL is not defined. Check your .env file.');

}

const adapter = new PrismaPg({ connectionString: databaseUrl });

const prisma = new PrismaClient({ adapter });

function daysAgo(days: number): Date {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days);
  return date;
}

async function main() {

  console.log('Starting database seed...');

  // --------------------------------------------------

  // 1. USER ROLE

  // --------------------------------------------------

  const userRole = await prisma.role.upsert({

    where: { name: 'USER' },

    update: {},

    create: {

      name: 'USER',

      description: 'Regular platform user',

    },

  });

  // --------------------------------------------------

  // 2. TEST USERS AND PROFILES

  // --------------------------------------------------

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

  const users = [];

  for (const [index, userData] of usersData.entries()) {
    const createdAt = daysAgo(index * 2);

    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: { createdAt },
      create: {
        email: userData.email,
        passwordHash,
        roleId: userRole.id,
        createdAt,
      },
    });

    await prisma.profile.upsert({

      where: { userId: user.id },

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

    console.log(`User ready: ${userData.email}`);

  }

  // --------------------------------------------------

  // 3. DESTINATIONS

  // --------------------------------------------------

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

        'Mountain town famous for its blue streets and nearby hiking trails.',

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

  const destinations = [];

  for (const destinationData of destinationsData) {

    // Destination.name is not unique in the schema, so findFirst is used.

    // Reusing existing destinations makes this seed safe to run repeatedly.

    const existingDestination = await prisma.destination.findFirst({

      where: {

        name: destinationData.name,

        region: destinationData.region,

      },

    });

    const destination =

      existingDestination ??

      (await prisma.destination.create({ data: destinationData }));

    destinations.push(destination);

    console.log(`Destination ready: ${destination.name}`);

  }

  // --------------------------------------------------

  // 4. ACTIVITIES AND DESTINATION-ACTIVITY RELATIONS

  // --------------------------------------------------

  const activitiesData = [

    {

      destinationName: 'Agadir',

      activities: [

        {

          name: 'Beach Swimming',

          description: 'Enjoy swimming and relaxing along Agadir beach.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Surfing',

          description: 'Experience surfing along the Atlantic coast.',

          difficulty: 'INTERMEDIATE',

        },

        {

          name: 'Coastal Hiking',

          description: 'Explore scenic coastal paths and ocean views.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Sandboarding',

          description: 'Try sandboarding on nearby sandy slopes.',

          difficulty: 'INTERMEDIATE',

        },

      ],

    },

    {

      destinationName: 'Akchour',

      activities: [

        {

          name: 'Waterfall Hiking',

          description:

            'Hike through mountain trails to discover the Akchour waterfalls.',

          difficulty: 'INTERMEDIATE',

        },

        {

          name: 'Swimming in Natural Pools',

          description: 'Cool off in natural pools surrounded by mountains.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Mountain Photography',

          description: 'Capture waterfalls, forests and mountain scenery.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Camping',

          description: 'Spend a night surrounded by the nature of the Rif Mountains.',

          difficulty: 'INTERMEDIATE',

        },

      ],

    },

    {

      destinationName: 'Toubkal',

      activities: [

        {

          name: 'Mountain Trekking',

          description: 'Explore the High Atlas mountain trails.',

          difficulty: 'INTERMEDIATE',

        },

        {

          name: 'Summit Climbing',

          description: 'Attempt the challenging ascent to Mount Toubkal summit.',

          difficulty: 'EXPERT',

        },

        {

          name: 'Mountain Camping',

          description: 'Experience overnight camping in the High Atlas.',

          difficulty: 'INTERMEDIATE',

        },

        {

          name: 'Sunrise Hiking',

          description: 'Enjoy an early morning hike with mountain views.',

          difficulty: 'EXPERT',

        },

      ],

    },

    {

      destinationName: 'Ourika Valley',

      activities: [

        {

          name: 'Valley Hiking',

          description: 'Discover scenic trails through the Ourika Valley.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Waterfall Exploration',

          description: 'Explore the Setti Fatma waterfalls.',

          difficulty: 'INTERMEDIATE',

        },

        {

          name: 'Nature Photography',

          description: 'Capture landscapes, rivers and traditional villages.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Riverside Picnic',

          description: 'Enjoy a relaxing picnic beside the Ourika River.',

          difficulty: 'BEGINNER',

        },

      ],

    },

    {

      destinationName: 'Ifrane',

      activities: [

        {

          name: 'Forest Hiking',

          description: 'Explore cedar forests and mountain trails.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Wildlife Observation',

          description: 'Discover local wildlife in the surrounding forests.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Mountain Biking',

          description: 'Ride through scenic forest and mountain paths.',

          difficulty: 'INTERMEDIATE',

        },

        {

          name: 'Lake Photography',

          description: 'Photograph forests, lakes and natural landscapes.',

          difficulty: 'BEGINNER',

        },

      ],

    },

    {

      destinationName: 'Chefchaouen',

      activities: [

        {

          name: 'Mountain Hiking',

          description: 'Explore hiking trails around the Rif Mountains.',

          difficulty: 'INTERMEDIATE',

        },

        {

          name: 'City Walking Tour',

          description: 'Discover the famous blue streets and old medina.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Spanish Mosque Sunset Hike',

          description: 'Walk to the Spanish Mosque and enjoy sunset views.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Talassemtane National Park Trek',

          description: 'Explore the landscapes and trails of the national park.',

          difficulty: 'EXPERT',

        },

      ],

    },

    {

      destinationName: 'Rabat',

      activities: [

        {

          name: 'Beach Walking',

          description: 'Enjoy a relaxing walk along the Atlantic coastline.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Rabat Surfing',

          description: 'Try surfing at coastal spots around Rabat.',

          difficulty: 'INTERMEDIATE',

        },

        {

          name: 'Coastal Cycling',

          description: 'Explore the coastline by bicycle.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Historical City Tour',

          description: 'Discover Rabat historical landmarks and cultural sites.',

          difficulty: 'BEGINNER',

        },

      ],

    },

    {

      destinationName: 'Dades Valley',

      activities: [

        {

          name: 'Valley Trekking',

          description: 'Explore the dramatic landscapes of the Dades Valley.',

          difficulty: 'INTERMEDIATE',

        },

        {

          name: 'Rock Climbing',

          description: 'Experience climbing among impressive rock formations.',

          difficulty: 'EXPERT',

        },

        {

          name: 'Dades Landscape Photography',

          description: 'Capture the cliffs and mountain scenery.',

          difficulty: 'BEGINNER',

        },

        {

          name: 'Scenic Road Exploration',

          description: 'Discover the winding roads and viewpoints of the valley.',

          difficulty: 'BEGINNER',

        },

      ],

    },

  ] as const;

  for (const destinationData of activitiesData) {

    const destination = destinations.find(

      (item) => item.name === destinationData.destinationName,

    );

    if (!destination) {

      console.warn(`Destination not found: ${destinationData.destinationName}`);

      continue;

    }

    for (const activityData of destinationData.activities) {

      // Activity.name is not unique in the schema, so findFirst is used.

      const existingActivity = await prisma.activity.findFirst({

        where: { name: activityData.name },

      });

      const activity =

        existingActivity ??

        (await prisma.activity.create({

          data: {

            name: activityData.name,

            description: activityData.description,

            difficulty: activityData.difficulty,

          },

        }));

      await prisma.destinationActivity.upsert({

        where: {

          destinationId_activityId: {

            destinationId: destination.id,

            activityId: activity.id,

          },

        },

        update: {},

        create: {

          destinationId: destination.id,

          activityId: activity.id,

        },

      });

      console.log(

        `Activity ready: ${activity.name} -> ${destination.name}`,

      );

    }

  }

  // --------------------------------------------------

  // 5. SAMPLE TRIPS

  // --------------------------------------------------

  // Dates are in the future relative to November 2026.

  const tripsData = [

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

      title: 'Ourika Valley Escape',

      description:

        'Explore the beautiful landscapes and nature of Ourika Valley.',

      creatorEmail: 'youssef@example.com',

      destinationName: 'Ourika Valley',

      startDate: '2026-11-25',

      endDate: '2026-11-26',

      maxParticipants: 15,

      status: 'DRAFT',

      difficulty: 'BEGINNER',

    },

    {

      title: 'Rabat Beach Adventure',

      description:

        'Enjoy a coastal experience with beach walks and city exploration.',

      creatorEmail: 'omar@example.com',

      destinationName: 'Rabat',

      startDate: '2026-12-01',

      endDate: '2026-12-02',

      maxParticipants: 20,

      status: 'DRAFT',

      difficulty: 'BEGINNER',

    },

    {

      title: 'Toubkal Mountain Trek',

      description:

        'Challenge yourself with a mountain trekking experience in the High Atlas.',

      creatorEmail: 'youssef@example.com',

      destinationName: 'Toubkal',

      startDate: '2026-12-05',

      endDate: '2026-12-07',

      maxParticipants: 8,

      status: 'DRAFT',

      difficulty: 'EXPERT',

    },

    {

      title: 'Ifrane Nature Weekend',

      description:

        'Explore cedar forests, mountain trails and peaceful natural landscapes.',

      creatorEmail: 'lina@example.com',

      destinationName: 'Ifrane',

      startDate: '2026-12-12',

      endDate: '2026-12-13',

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

      startDate: '2026-12-18',

      endDate: '2026-12-20',

      maxParticipants: 10,

      status: 'DRAFT',

      difficulty: 'INTERMEDIATE',

    },

    {

      title: 'Agadir Coastal Adventure',

      description:

        'Enjoy a relaxing coastal adventure with beach activities and exploration.',

      creatorEmail: 'test@example.com',

      destinationName: 'Agadir',

      startDate: '2026-12-22',

      endDate: '2026-12-24',

      maxParticipants: 12,

      status: 'DRAFT',

      difficulty: 'BEGINNER',

    },

    {

      title: 'Dades Valley Expedition',

      description:

        'Explore the impressive landscapes and mountains of Dades Valley.',

      creatorEmail: 'omar@example.com',

      destinationName: 'Dades Valley',

      startDate: '2027-01-08',

      endDate: '2027-01-10',

      maxParticipants: 8,

      status: 'DRAFT',

      difficulty: 'EXPERT',

    },

  ] as const;

  for (const [index, tripData] of tripsData.entries()) {
    const createdAt = daysAgo(index % 7);

    const creator = users.find(

      (user) => user.email === tripData.creatorEmail,

    );

    if (!creator) {

      console.warn(`Creator not found: ${tripData.creatorEmail}`);

      continue;

    }

    const destination = destinations.find(

      (item) => item.name === tripData.destinationName,

    );

    if (!destination) {

      console.warn(`Destination not found: ${tripData.destinationName}`);

      continue;

    }

    const existingTrip = await prisma.trip.findFirst({

      where: {

        title: tripData.title,

        creatorId: creator.id,

      },

    });

    if (existingTrip) {
      await prisma.trip.update({
        where: { id: existingTrip.id },
        data: { createdAt },
      });
      console.log(`Trip dates updated: ${tripData.title}`);
      continue;
    }

    const trip = await prisma.trip.create({

      data: {

        title: tripData.title,

        description: tripData.description,

        startDate: new Date(`${tripData.startDate}T09:00:00.000Z`),

        endDate: new Date(`${tripData.endDate}T18:00:00.000Z`),

        maxParticipants: tripData.maxParticipants,

        status: tripData.status,

        difficulty: tripData.difficulty,

        createdAt,
        creator: { connect: { id: creator.id } },

        mainDestination: { connect: { id: destination.id } },

      },

    });

    console.log(`Trip created: ${trip.title}`);

  }

  console.log('Database seed completed successfully!');

}

main()

  .catch((error) => {

    console.error('Seed failed:', error);

    process.exitCode = 1;

  })

  .finally(async () => {

    await prisma.$disconnect();

  });