
// import dotenv from 'dotenv';
// import { PrismaPg } from '@prisma/adapter-pg';
// import { PrismaClient } from '../src/generated/prisma/client.js';
// import * as bcrypt from 'bcrypt';

// // Load .env from the backend project root.
// // If your .env is one directory above the backend, change this to:
// // dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
// dotenv.config();

// const databaseUrl = process.env.DATABASE_URL;

// if (!databaseUrl) {
//   throw new Error('DATABASE_URL is not defined. Check your .env file.');
// }

// const adapter = new PrismaPg({ connectionString: databaseUrl });
// const prisma = new PrismaClient({ adapter });

// async function main() {
//   console.log('Starting database seed...');

//   // --------------------------------------------------
//   // 1. USER ROLE
//   // --------------------------------------------------
//   const userRole = await prisma.role.upsert({
//     where: { name: 'USER' },
//     update: {},
//     create: {
//       name: 'USER',
//       description: 'Regular platform user',
//     },
//   });

//   // --------------------------------------------------
//   // 2. TEST USERS AND PROFILES
//   // --------------------------------------------------
//   const passwordHash = await bcrypt.hash('Test1234!', 10);

//   const usersData = [
//     {
//       email: 'test@example.com',
//       firstName: 'Salma',
//       lastName: 'Test',
//       userName: 'salma_test',
//       bio: 'Adventure lover and hiking enthusiast.',
//       location: 'Morocco',
//     },
//     {
//       email: 'youssef@example.com',
//       firstName: 'Youssef',
//       lastName: 'Test',
//       userName: 'youssef_test',
//       bio: 'Mountain explorer and nature lover.',
//       location: 'Marrakech, Morocco',
//     },
//     {
//       email: 'lina@example.com',
//       firstName: 'Lina',
//       lastName: 'Test',
//       userName: 'lina_test',
//       bio: 'Photography and outdoor adventure enthusiast.',
//       location: 'Casablanca, Morocco',
//     },
//     {
//       email: 'omar@example.com',
//       firstName: 'Omar',
//       lastName: 'Test',
//       userName: 'omar_test',
//       bio: 'Camping, traveling and discovering new places.',
//       location: 'Rabat, Morocco',
//     },
//   ];

//   const users = [];

//   for (const userData of usersData) {
//     const user = await prisma.user.upsert({
//       where: { email: userData.email },
//       update: {},
//       create: {
//         email: userData.email,
//         passwordHash,
//         roleId: userRole.id,
//       },
//     });

//     await prisma.profile.upsert({
//       where: { userId: user.id },
//       update: {},
//       create: {
//         userId: user.id,
//         firstName: userData.firstName,
//         lastName: userData.lastName,
//         userName: userData.userName,
//         bio: userData.bio,
//         location: userData.location,
//       },
//     });

//     users.push(user);
//     console.log(`User ready: ${userData.email}`);
//   }

//   // --------------------------------------------------
//   // 3. DESTINATIONS
//   // --------------------------------------------------
//   const destinationsData = [
//     {
//       name: 'Agadir',
//       description:
//         'Coastal destination known for its beaches and outdoor activities.',
//       region: 'Souss-Massa',
//       latitude: 30.4278,
//       longitude: -9.5981,
//     },
//     {
//       name: 'Akchour',
//       description:
//         'Mountain destination known for its waterfalls and hiking trails.',
//       region: 'Tangier-Tetouan-Al Hoceima',
//       latitude: 35.242,
//       longitude: -5.178,
//     },
//     {
//       name: 'Toubkal',
//       description:
//         'High Atlas mountain destination known for trekking and climbing.',
//       region: 'Marrakech-Safi',
//       latitude: 31.059,
//       longitude: -7.915,
//     },
//     {
//       name: 'Ourika Valley',
//       description:
//         'Beautiful valley in the High Atlas known for its natural scenery.',
//       region: 'Marrakech-Safi',
//       latitude: 31.336,
//       longitude: -7.769,
//     },
//     {
//       name: 'Ifrane',
//       description:
//         'Mountain town known for its forests, nature and peaceful atmosphere.',
//       region: 'Fes-Meknes',
//       latitude: 33.5228,
//       longitude: -5.1109,
//     },
//     {
//       name: 'Chefchaouen',
//       description:
//         'Mountain town famous for its blue streets and nearby hiking trails.',
//       region: 'Tangier-Tetouan-Al Hoceima',
//       latitude: 35.1688,
//       longitude: -5.2636,
//     },
//     {
//       name: 'Rabat',
//       description:
//         'Coastal capital city with beaches and cultural attractions.',
//       region: 'Rabat-Sale-Kenitra',
//       latitude: 34.0209,
//       longitude: -6.8416,
//     },
//     {
//       name: 'Dades Valley',
//       description:
//         'Valley known for its mountain landscapes and scenic roads.',
//       region: 'Draa-Tafilalet',
//       latitude: 31.45,
//       longitude: -5.95,
//     },
//   ];

//   const destinations = [];

//   for (const destinationData of destinationsData) {
//     // Destination.name is not unique in the schema, so findFirst is used.
//     // Reusing existing destinations makes this seed safe to run repeatedly.
//     const existingDestination = await prisma.destination.findFirst({
//       where: {
//         name: destinationData.name,
//         region: destinationData.region,
//       },
//     });

//     const destination =
//       existingDestination ??
//       (await prisma.destination.create({ data: destinationData }));

//     destinations.push(destination);
//     console.log(`Destination ready: ${destination.name}`);
//   }

//   // --------------------------------------------------
//   // 4. ACTIVITIES AND DESTINATION-ACTIVITY RELATIONS
//   // --------------------------------------------------
//   const activitiesData = [
//     {
//       destinationName: 'Agadir',
//       activities: [
//         {
//           name: 'Beach Swimming',
//           description: 'Enjoy swimming and relaxing along Agadir beach.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Surfing',
//           description: 'Experience surfing along the Atlantic coast.',
//           difficulty: 'INTERMEDIATE',
//         },
//         {
//           name: 'Coastal Hiking',
//           description: 'Explore scenic coastal paths and ocean views.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Sandboarding',
//           description: 'Try sandboarding on nearby sandy slopes.',
//           difficulty: 'INTERMEDIATE',
//         },
//       ],
//     },
//     {
//       destinationName: 'Akchour',
//       activities: [
//         {
//           name: 'Waterfall Hiking',
//           description:
//             'Hike through mountain trails to discover the Akchour waterfalls.',
//           difficulty: 'INTERMEDIATE',
//         },
//         {
//           name: 'Swimming in Natural Pools',
//           description: 'Cool off in natural pools surrounded by mountains.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Mountain Photography',
//           description: 'Capture waterfalls, forests and mountain scenery.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Camping',
//           description: 'Spend a night surrounded by the nature of the Rif Mountains.',
//           difficulty: 'INTERMEDIATE',
//         },
//       ],
//     },
//     {
//       destinationName: 'Toubkal',
//       activities: [
//         {
//           name: 'Mountain Trekking',
//           description: 'Explore the High Atlas mountain trails.',
//           difficulty: 'INTERMEDIATE',
//         },
//         {
//           name: 'Summit Climbing',
//           description: 'Attempt the challenging ascent to Mount Toubkal summit.',
//           difficulty: 'EXPERT',
//         },
//         {
//           name: 'Mountain Camping',
//           description: 'Experience overnight camping in the High Atlas.',
//           difficulty: 'INTERMEDIATE',
//         },
//         {
//           name: 'Sunrise Hiking',
//           description: 'Enjoy an early morning hike with mountain views.',
//           difficulty: 'EXPERT',
//         },
//       ],
//     },
//     {
//       destinationName: 'Ourika Valley',
//       activities: [
//         {
//           name: 'Valley Hiking',
//           description: 'Discover scenic trails through the Ourika Valley.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Waterfall Exploration',
//           description: 'Explore the Setti Fatma waterfalls.',
//           difficulty: 'INTERMEDIATE',
//         },
//         {
//           name: 'Nature Photography',
//           description: 'Capture landscapes, rivers and traditional villages.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Riverside Picnic',
//           description: 'Enjoy a relaxing picnic beside the Ourika River.',
//           difficulty: 'BEGINNER',
//         },
//       ],
//     },
//     {
//       destinationName: 'Ifrane',
//       activities: [
//         {
//           name: 'Forest Hiking',
//           description: 'Explore cedar forests and mountain trails.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Wildlife Observation',
//           description: 'Discover local wildlife in the surrounding forests.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Mountain Biking',
//           description: 'Ride through scenic forest and mountain paths.',
//           difficulty: 'INTERMEDIATE',
//         },
//         {
//           name: 'Lake Photography',
//           description: 'Photograph forests, lakes and natural landscapes.',
//           difficulty: 'BEGINNER',
//         },
//       ],
//     },
//     {
//       destinationName: 'Chefchaouen',
//       activities: [
//         {
//           name: 'Mountain Hiking',
//           description: 'Explore hiking trails around the Rif Mountains.',
//           difficulty: 'INTERMEDIATE',
//         },
//         {
//           name: 'City Walking Tour',
//           description: 'Discover the famous blue streets and old medina.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Spanish Mosque Sunset Hike',
//           description: 'Walk to the Spanish Mosque and enjoy sunset views.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Talassemtane National Park Trek',
//           description: 'Explore the landscapes and trails of the national park.',
//           difficulty: 'EXPERT',
//         },
//       ],
//     },
//     {
//       destinationName: 'Rabat',
//       activities: [
//         {
//           name: 'Beach Walking',
//           description: 'Enjoy a relaxing walk along the Atlantic coastline.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Rabat Surfing',
//           description: 'Try surfing at coastal spots around Rabat.',
//           difficulty: 'INTERMEDIATE',
//         },
//         {
//           name: 'Coastal Cycling',
//           description: 'Explore the coastline by bicycle.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Historical City Tour',
//           description: 'Discover Rabat historical landmarks and cultural sites.',
//           difficulty: 'BEGINNER',
//         },
//       ],
//     },
//     {
//       destinationName: 'Dades Valley',
//       activities: [
//         {
//           name: 'Valley Trekking',
//           description: 'Explore the dramatic landscapes of the Dades Valley.',
//           difficulty: 'INTERMEDIATE',
//         },
//         {
//           name: 'Rock Climbing',
//           description: 'Experience climbing among impressive rock formations.',
//           difficulty: 'EXPERT',
//         },
//         {
//           name: 'Dades Landscape Photography',
//           description: 'Capture the cliffs and mountain scenery.',
//           difficulty: 'BEGINNER',
//         },
//         {
//           name: 'Scenic Road Exploration',
//           description: 'Discover the winding roads and viewpoints of the valley.',
//           difficulty: 'BEGINNER',
//         },
//       ],
//     },
//   ] as const;

//   for (const destinationData of activitiesData) {
//     const destination = destinations.find(
//       (item) => item.name === destinationData.destinationName,
//     );

//     if (!destination) {
//       console.warn(`Destination not found: ${destinationData.destinationName}`);
//       continue;
//     }

//     for (const activityData of destinationData.activities) {
//       // Activity.name is not unique in the schema, so findFirst is used.
//       const existingActivity = await prisma.activity.findFirst({
//         where: { name: activityData.name },
//       });

//       const activity =
//         existingActivity ??
//         (await prisma.activity.create({
//           data: {
//             name: activityData.name,
//             description: activityData.description,
//             difficulty: activityData.difficulty,
//           },
//         }));

//       await prisma.destinationActivity.upsert({
//         where: {
//           destinationId_activityId: {
//             destinationId: destination.id,
//             activityId: activity.id,
//           },
//         },
//         update: {},
//         create: {
//           destinationId: destination.id,
//           activityId: activity.id,
//         },
//       });

//       console.log(
//         `Activity ready: ${activity.name} -> ${destination.name}`,
//       );
//     }
//   }

//   // --------------------------------------------------
//   // 5. SAMPLE TRIPS
//   // --------------------------------------------------
//   // Dates are in the future relative to November 2026.
//   const tripsData = [
//     {
//       title: 'Akchour Hiking Weekend',
//       description:
//         'Discover the beautiful waterfalls and hiking trails of Akchour.',
//       creatorEmail: 'test@example.com',
//       destinationName: 'Akchour',
//       startDate: '2026-11-20',
//       endDate: '2026-11-22',
//       maxParticipants: 10,
//       status: 'DRAFT',
//       difficulty: 'INTERMEDIATE',
//     },
//     {
//       title: 'Ourika Valley Escape',
//       description:
//         'Explore the beautiful landscapes and nature of Ourika Valley.',
//       creatorEmail: 'youssef@example.com',
//       destinationName: 'Ourika Valley',
//       startDate: '2026-11-25',
//       endDate: '2026-11-26',
//       maxParticipants: 15,
//       status: 'DRAFT',
//       difficulty: 'BEGINNER',
//     },
//     {
//       title: 'Rabat Beach Adventure',
//       description:
//         'Enjoy a coastal experience with beach walks and city exploration.',
//       creatorEmail: 'omar@example.com',
//       destinationName: 'Rabat',
//       startDate: '2026-12-01',
//       endDate: '2026-12-02',
//       maxParticipants: 20,
//       status: 'DRAFT',
//       difficulty: 'BEGINNER',
//     },
//     {
//       title: 'Toubkal Mountain Trek',
//       description:
//         'Challenge yourself with a mountain trekking experience in the High Atlas.',
//       creatorEmail: 'youssef@example.com',
//       destinationName: 'Toubkal',
//       startDate: '2026-12-05',
//       endDate: '2026-12-07',
//       maxParticipants: 8,
//       status: 'DRAFT',
//       difficulty: 'EXPERT',
//     },
//     {
//       title: 'Ifrane Nature Weekend',
//       description:
//         'Explore cedar forests, mountain trails and peaceful natural landscapes.',
//       creatorEmail: 'lina@example.com',
//       destinationName: 'Ifrane',
//       startDate: '2026-12-12',
//       endDate: '2026-12-13',
//       maxParticipants: 6,
//       status: 'DRAFT',
//       difficulty: 'BEGINNER',
//     },
//     {
//       title: 'Chefchaouen Trail Discovery',
//       description:
//         'Discover the mountain trails and natural beauty around Chefchaouen.',
//       creatorEmail: 'lina@example.com',
//       destinationName: 'Chefchaouen',
//       startDate: '2026-12-18',
//       endDate: '2026-12-20',
//       maxParticipants: 10,
//       status: 'DRAFT',
//       difficulty: 'INTERMEDIATE',
//     },
//     {
//       title: 'Agadir Coastal Adventure',
//       description:
//         'Enjoy a relaxing coastal adventure with beach activities and exploration.',
//       creatorEmail: 'test@example.com',
//       destinationName: 'Agadir',
//       startDate: '2026-12-22',
//       endDate: '2026-12-24',
//       maxParticipants: 12,
//       status: 'DRAFT',
//       difficulty: 'BEGINNER',
//     },
//     {
//       title: 'Dades Valley Expedition',
//       description:
//         'Explore the impressive landscapes and mountains of Dades Valley.',
//       creatorEmail: 'omar@example.com',
//       destinationName: 'Dades Valley',
//       startDate: '2027-01-08',
//       endDate: '2027-01-10',
//       maxParticipants: 8,
//       status: 'DRAFT',
//       difficulty: 'EXPERT',
//     },
//   ] as const;

//   for (const tripData of tripsData) {
//     const creator = users.find(
//       (user) => user.email === tripData.creatorEmail,
//     );

//     if (!creator) {
//       console.warn(`Creator not found: ${tripData.creatorEmail}`);
//       continue;
//     }

//     const destination = destinations.find(
//       (item) => item.name === tripData.destinationName,
//     );

//     if (!destination) {
//       console.warn(`Destination not found: ${tripData.destinationName}`);
//       continue;
//     }

//     const existingTrip = await prisma.trip.findFirst({
//       where: {
//         title: tripData.title,
//         creatorId: creator.id,
//       },
//     });

//     if (existingTrip) {
//       console.log(`Trip already exists: ${tripData.title}`);
//       continue;
//     }

//     const trip = await prisma.trip.create({
//       data: {
//         title: tripData.title,
//         description: tripData.description,
//         startDate: new Date(`${tripData.startDate}T09:00:00.000Z`),
//         endDate: new Date(`${tripData.endDate}T18:00:00.000Z`),
//         maxParticipants: tripData.maxParticipants,
//         status: tripData.status,
//         difficulty: tripData.difficulty,
//         creator: { connect: { id: creator.id } },
//         mainDestination: { connect: { id: destination.id } },
//       },
//     });

//     console.log(`Trip created: ${trip.title}`);
//   }

//   console.log('Database seed completed successfully!');
// }

// main()
//   .catch((error) => {
//     console.error('Seed failed:', error);
//     process.exitCode = 1;
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });




/**
 * Dashboard-only development seed for Subol.
 * Run from backend/: npx tsx prisma/seed-dashboard.ts
 *
 * Creates/updates demo users, destinations, trips,
 * friendships, participants and posts.
 *
 * Does not delete existing data.
//  */

// import dotenv from 'dotenv';
// import path from 'node:path';
// import { PrismaPg } from '@prisma/adapter-pg';
// import { PrismaClient } from '../src/generated/prisma/client.js';
// import * as bcrypt from 'bcrypt';

// dotenv.config({
//   path: path.resolve(process.cwd(), '../.env'),
// });

// function daysFromNow(days: number): Date {
//   const date = new Date();
//   date.setUTCDate(date.getUTCDate() + days);
//   return date;
// }
//  async function main() {
//    const connectionString = process.env.DATABASE_URL;

//    if (!connectionString) {
//      throw new Error('DATABASE_URL is missing. Check your root .env file.');
//    }

//    const adapter = new PrismaPg({ connectionString });
//    const prisma = new PrismaClient({ adapter });

//    try {
//      // 1. Create the USER role if it doesn't exist.
//      const role = await prisma.role.upsert({
//        where: { name: 'USER' },
//        update: {},
//        create: {
//          name: 'USER',
//          description: 'Regular test user',
//        },
//      });

//      await prisma.role.upsert({
//        where: { name: 'ADMIN' },
//        update: {},
//        create: { name: 'ADMIN', description: 'Platform administrator' },
//      });

//      // Development-only accounts. All passwords are hashed with bcrypt.
//      const usersData = [
//        { email: 'fatima.test@example.com', firstName: 'Fatima', lastName: 'Test', userName: 'fatima_test', bio: 'Test account for chat development', location: 'Morocco' },
//        { email: 'sara.test@example.com', firstName: 'Sara', lastName: 'Test', userName: 'sara_test', bio: 'Test account for chat development', location: 'Morocco' },
//        { email: 'test@example.com', firstName: 'Salma', lastName: 'Amrani', userName: 'salma_test', bio: 'Hiking and discovering Morocco.', location: 'Agadir, Morocco' },
//        { email: 'youssef@example.com', firstName: 'Youssef', lastName: 'Alaoui', userName: 'youssef_test', bio: 'Mountain lover and camping enthusiast.', location: 'Marrakech, Morocco' },
//        { email: 'lina@example.com', firstName: 'Lina', lastName: 'Bennani', userName: 'lina_test', bio: 'Exploring nature and taking photos.', location: 'Casablanca, Morocco' },
//        { email: 'omar@example.com', firstName: 'Omar', lastName: 'Idrissi', userName: 'omar_test', bio: 'Adventure trips and weekend escapes.', location: 'Rabat, Morocco' },
//      ];

//      const users: { user: { id: string; email: string } }[] = [];
//      for (const userData of usersData) {
//        const passwordHash = await bcrypt.hash('Password123!', 10);
//        const user = await prisma.user.upsert({
//          where: { email: userData.email },
//          update: {},
//          create: { email: userData.email, passwordHash, roleId: role.id },
//        });
//        const profile = await prisma.profile.upsert({
//          where: { userId: user.id },
//          update: {},
//          create: {
//            userId: user.id,
//            firstName: userData.firstName,
//            lastName: userData.lastName,
//            userName: userData.userName,
//            bio: userData.bio,
//            location: userData.location,
//          },
//        });
//        users.push({ user });
//        console.log(`User: ${user.email} | ${profile.userName} | ${user.id}`);
//      }

//      // Create 2 direct conversations for chat testing

// //  const testConversations = [
// //    {
// //      user1: '772bc882-bfdc-48e6-a851-4eb6555298f5',
// //      user2: '8bb65d57-d771-4246-9c01-998925ee5a13',
// //      firstMessage: 'Hey! How are you?',
// //    },
// //    {
// //      user1: '772bc882-bfdc-48e6-a851-4eb6555298f5',
// //      user2: 'a6ba5709-e47d-4583-b572-e2794ff3ad78',
// //      firstMessage: 'Hey! Want to plan a camping trip?',
// //    },
// //  ];

// //  for (const conv of testConversations) {
// //    const [userA, userB] = [conv.user1, conv.user2].sort();

// //    const directKey = `${userA}:${userB}`;
// //    await prisma.conversation.upsert({
// //      where: {
// //        directKey: directKey,
// //      },
// //      update: {},
// //      create: {
// //        type: 'DIRECT',
// //        directKey: directKey,

// //        members: {
// //          create: [
// //            {
// //              userId: conv.user1,
// //              role: 'MEMBER',
// //            },
// //            {
// //              userId: conv.user2,
// //              role: 'MEMBER',
// //            },
// //          ],
// //        },

// //        messages: {
// //          create: {
// //            senderId: conv.user1,
// //            content: conv.firstMessage,
// //          },
// //        },
// //      },
// //    });

// //   console.log(`Conversation created: ${conv.user1} <-> ${conv.user2}`);
// // }

// async function main() {
//   const connectionString = process.env.DATABASE_URL;

//   if (!connectionString) {
//     throw new Error('DATABASE_URL is missing in root .env');
//   }

//   const prisma = new PrismaClient({
//     adapter: new PrismaPg({ connectionString }),
//   });

//   try {
//     // ==========================================
//     // 1. ROLE
//     // ==========================================

//     const role = await prisma.role.upsert({
//       where: { name: 'USER' },
//       update: {},
//       create: {
//         name: 'USER',
//         description: 'Regular user',
//       },
//     });

//     // ==========================================
//     // 2. USERS + PROFILES
//     // ==========================================

//     const accounts = [
//       {
//         email: 'test@example.com',
//         firstName: 'Salma',
//         lastName: 'Amrani',
//         userName: 'salma_test',
//         location: 'Agadir, Morocco',
//         bio: 'Travel enthusiast | Exploring Morocco, one destination at a time. Passionate about hiking, nature and discovering new places.',
//         avatarUrl: '',
//     },
//       {
//         email: 'youssef@example.com',
//         firstName: 'Youssef',
//         lastName: 'Alaoui',
//         userName: 'alaou',
//         location: 'Marrakech, Morocco',
//       },
//       {
//         email: 'lina@example.com',
//         firstName: 'Lina',
//         lastName: 'Bennani',
//         userName: 'lina_test',
//         location: 'Casablanca, Morocco',
//       },
//       {
//         email: 'omar@example.com',
//         firstName: 'Omar',
//         lastName: 'Idrissi',
//         userName: 'omar_test',
//         location: 'Rabat, Morocco',
//       },
//       {
//         email: 'fatima.test@example.com',
//         firstName: 'Fatima',
//         lastName: 'Test',
//         userName: 'fatima_test',
//         location: 'Morocco',
//       },
//       {
//         email: 'sara.test@example.com',
//         firstName: 'Sara',
//         lastName: 'Test',
//         userName: 'sara_test',
//         location: 'Morocco',
//       },
//     ];

//     const users = new Map<string, string>();

//     const passwordHash = await bcrypt.hash('Password123!', 10);

//     for (const account of accounts) {
//       const user = await prisma.user.upsert({
//         where: {
//           email: account.email,
//         },
//         update: {},
//         create: {
//           email: account.email,
//           passwordHash,
//           roleId: role.id,
//         },
//       });

//       await prisma.profile.upsert({
//         where: {
//           userId: user.id,
//         },
//         update: {
//            bio: account.bio,
//           avatarUrl: account.avatarUrl,
//         },
//         create: {
//           userId: user.id,
//           firstName: account.firstName,
//           lastName: account.lastName,
//           userName: account.userName,
//           location: account.location,
//         },
//       });

//       users.set(account.email, user.id);

//       console.log(`User: ${account.email} | ${user.id}`);
//     }

//     const id = (email: string): string => {
//       const value = users.get(email);

//       if (!value) {
//         throw new Error(`Unknown seed user: ${email}`);
//       }

//       return value;
//     };

//     // ==========================================
//     // 3. DESTINATIONS + IMAGES
//     // ==========================================

//     // Images must exist in:
//     // frontend/public/images/destinations/
//     //
//     // Database stores public URLs, not local file paths.

//     const destinationsData = [
//       {
//         name: 'Atlas Mountains',
//         region: 'High Atlas',
//         location: 'High Atlas, Morocco',
//         category: 'Mountain Adventure',
//         description:
//           'Discover breathtaking mountain views and peaceful hiking trails.',
//         mainImageUrl:
//           '/images/destinations/atlas-mountains.png',
//       },
//       {
//         name: 'Sahara Desert',
//         region: 'Draa-Tafilalet',
//         location: 'Merzouga, Morocco',
//         category: 'Desert Escape',
//         description:
//           'Explore golden dunes, beautiful sunsets, and unforgettable desert nights.',
//         mainImageUrl:
//           '/images/destinations/sahara.png',
//       },
//       {
//         name: 'Akchour',
//         region: 'Tanger-Tetouan-Al Hoceima',
//         location: 'Chefchaouen, Morocco',
//         category: 'Nature Escape',
//         description:
//           'Enjoy crystal-clear rivers, green valleys, and stunning waterfalls.',
//         mainImageUrl:
//           '/images/destinations/akchour.png',
//       },
//     ];

//     const destinations = new Map<string, string>();

//     for (const data of destinationsData) {
//       const existing = await prisma.destination.findFirst({
//         where: {
//           name: data.name,
//         },
//       });

//       const destination = existing
//         ? await prisma.destination.update({
//             where: {
//               id: existing.id,
//             },
//             data: {
//               // Update only the image for existing destinations.
//               // Preserve teammates' other destination fields.
//               mainImageUrl: data.mainImageUrl,
//             },
//           })
//         : await prisma.destination.create({
//             data: {
//               ...data,
//               createdAt: new Date(),
//             },
//           });

//       destinations.set(data.name, destination.id);

//       console.log(
//         `Destination: ${destination.name} | ${data.mainImageUrl}`,
//       );
//     }

//     const destId = (name: string): string => {
//       const value = destinations.get(name);

//       if (!value) {
//         throw new Error(`Unknown destination: ${name}`);
//       }

//       return value;
//     };

//     // ==========================================
//     // 4. TRIPS
//     // ==========================================

//     const tripsData = [
//       {
//         title: '[Dashboard Demo] Akchour Hiking',
//         creator: 'test@example.com',
//         destination: 'Akchour',
//         start: 10,
//         end: 12,
//         status: 'PLANNED' as const,
//         difficulty: 'INTERMEDIATE' as const,
//       },
//       {
//         title: '[Dashboard Demo] Merzouga Weekend',
//         creator: 'test@example.com',
//         destination: 'Sahara Desert',
//         start: 25,
//         end: 28,
//         status: 'PLANNED' as const,
//         difficulty: 'BEGINNER' as const,
//       },
//       {
//         title: '[Dashboard Demo] Ifrane Memories',
//         creator: 'test@example.com',
//         destination: 'Atlas Mountains',
//         start: -40,
//         end: -38,
//         status: 'COMPLETED' as const,
//         difficulty: 'BEGINNER' as const,
//       },
//       {
//         title: '[Dashboard Demo] Youssef Atlas Adventure',
//         creator: 'youssef@example.com',
//         destination: 'Atlas Mountains',
//         start: 18,
//         end: 21,
//         status: 'PLANNED' as const,
//         difficulty: 'INTERMEDIATE' as const,
//       },
//     ];

//     const tripIds = new Map<string, string>();

//     for (const data of tripsData) {
//       const creatorId = id(data.creator);

//       const existing = await prisma.trip.findFirst({
//         where: {
//           title: data.title,
//           creatorId,
//         },
//       });

//       const fields = {
//         description:
//           'Development-only trip for dashboard API testing.',
//         startDate: daysFromNow(data.start),
//         endDate: daysFromNow(data.end),
//         status: data.status,
//         difficulty: data.difficulty,
//         mainDestinationId: destId(data.destination),
//       };

//       const trip = existing
//         ? await prisma.trip.update({
//             where: {
//               id: existing.id,
//             },
//             data: fields,
//           })
//         : await prisma.trip.create({
//             data: {
//               ...fields,
//               title: data.title,
//               creatorId,
//             },
//           });

//       tripIds.set(data.title, trip.id);

//       console.log(`Trip: ${trip.title}`);
//     }

//     // ==========================================
//     // 5. TRIP PARTICIPANTS
//     // ==========================================

//     // Salma joins Youssef's trip.
//     // This tests trips where user is a participant
//     // rather than the creator.

//     const joinedTripId = tripIds.get(
//       '[Dashboard Demo] Youssef Atlas Adventure',
//     );

//     if (!joinedTripId) {
//       throw new Error('Missing demo trip');
//     }

//     await prisma.tripParticipant.upsert({
//       where: {
//         userId_tripId: {
//           userId: id('test@example.com'),
//           tripId: joinedTripId,
//         },
//       },
//       update: {
//         status: 'ACCEPTED',
//       },
//       create: {
//         userId: id('test@example.com'),
//         tripId: joinedTripId,
//         status: 'ACCEPTED',
//       },
//     });

//     // ==========================================
//     // 6. FRIENDSHIPS
//     // ==========================================

//     const friends = [
//       {
//         sender: 'test@example.com',
//         receiver: 'youssef@example.com',
//       },
//       {
//         sender: 'lina@example.com',
//         receiver: 'test@example.com',
//       },
//       {
//         sender: 'test@example.com',
//         receiver: 'omar@example.com',
//       },
//     ];

//     for (const friend of friends) {
//       await prisma.friendship.upsert({
//         where: {
//           senderId_receiverId: {
//             senderId: id(friend.sender),
//             receiverId: id(friend.receiver),
//           },
//         },
//         update: {
//           status: 'ACCEPTED',
//         },
//         create: {
//           senderId: id(friend.sender),
//           receiverId: id(friend.receiver),
//           status: 'ACCEPTED',
//         },
//       });
//     }

//     // ==========================================
//     // 7. POSTS / SHARED MEMORIES
//     // ==========================================

//     const posts = [
//       '[Dashboard Demo] First hiking memory in Ifrane!',
//       '[Dashboard Demo] Looking forward to my next adventure.',
//     ];

//     for (const content of posts) {
//       const existing = await prisma.post.findFirst({
//         where: {
//           authorId: id('test@example.com'),
//           content,
//         },
//       });

//       if (!existing) {
//         await prisma.post.create({
//           data: {
//             authorId: id('test@example.com'),
//             content,
//           },
//         });
//       }
//     }

//     // ==========================================
//     // 8. DASHBOARD STATS VERIFICATION
//     // ==========================================

//     const salmaId = id('test@example.com');

//     const ownedOrJoined = {
//       OR: [
//         {
//           creatorId: salmaId,
//         },
//         {
//           participants: {
//             some: {
//               userId: salmaId,
//               status: 'ACCEPTED' as const,
//             },
//           },
//         },
//       ],
//     };

//     const [
//       myTrips,
//       upcomingTrips,
//       myFriends,
//       sharedMemories,
//     ] = await Promise.all([
//       prisma.trip.count({
//         where: ownedOrJoined,
//       }),

//       prisma.trip.count({
//         where: {
//           AND: [
//             ownedOrJoined,
//             {
//               status: 'PLANNED',
//               startDate: {
//                 gte: new Date(),
//               },
//             },
//           ],
//         },
//       }),

//       prisma.friendship.count({
//         where: {
//           status: 'ACCEPTED',
//           OR: [
//             { senderId: salmaId },
//             { receiverId: salmaId },
//           ],
//         },
//       }),

//       prisma.post.count({
//         where: {
//           authorId: salmaId,
//         },
//       }),
//     ]);

//     console.log('\n=================================');
//     console.log('DASHBOARD SEED COMPLETED');
//     console.log('=================================');

//     console.log('Test account: test@example.com');
//     console.log('Password for NEW accounts: Password123!');

//     console.log('Stats:', {
//       myTrips,
//       upcomingTrips,
//       myFriends,
//       sharedMemories,
//     });

//     console.log('Existing non-demo records preserved.');
//   } finally {
//     await prisma.$disconnect();
//   }
// }

// main().catch((error) => {
//   console.error('Dashboard seed failed:', error);
//   process.exitCode = 1;
// });






import "dotenv/config";
import * as bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient} from "../src/generated/prisma/client";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

// ==========================================
// MAIN SEED
// ==========================================

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is missing in root .env");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  try {
    // ==========================================
    // 1. ROLE
    // ==========================================

    const role = await prisma.role.upsert({
      where: { name: "USER" },
      update: {},
      create: {
        name: "USER",
        description: "Regular user",
      },
    });

    // ==========================================
    // 2. USERS + PROFILES
    // ==========================================

    type SeedAccount = {
      email: string;
      firstName: string;
      lastName: string;
      userName: string;
      location: string;
      bio: string | null;
      avatarUrl: string | null;
    };

    const accounts: SeedAccount[] = [
      {
        email: "test@example.com",
        firstName: "Salma",
        lastName: "Amrani",
        userName: "salma_test",
        location: "Agadir, Morocco",
        bio: "Travel enthusiast | Exploring Morocco, one destination at a time. Passionate about hiking, nature and discovering new places.",
        avatarUrl: null,
      },
      {
        email: "youssef@example.com",
        firstName: "Youssef",
        lastName: "Alaoui",
        userName: "alaou",
        location: "Marrakech, Morocco",
        bio: "Mountain lover and adventure seeker. Always looking for the next trail.",
        avatarUrl: null,
      },
      {
        email: "lina@example.com",
        firstName: "Lina",
        lastName: "Bennani",
        userName: "lina_test",
        location: "Casablanca, Morocco",
        bio: "Nature, photography and discovering hidden places.",
        avatarUrl: null,
      },
      {
        email: "omar@example.com",
        firstName: "Omar",
        lastName: "Idrissi",
        userName: "omar_test",
        location: "Rabat, Morocco",
        bio: "Hiking enthusiast and weekend explorer.",
        avatarUrl: null,
      },
      {
        email: "fatima.test@example.com",
        firstName: "Fatima",
        lastName: "Test",
        userName: "fatima_test",
        location: "Morocco",
        bio: "I love discovering new destinations and sharing memories.",
        avatarUrl: null,
      },
      {
        email: "sara.test@example.com",
        firstName: "Sara",
        lastName: "Test",
        userName: "sara_test",
        location: "Morocco",
        bio: "Outdoor adventures and beautiful landscapes.",
        avatarUrl: null,
      },
    ];

    const users = new Map<string, string>();

    const passwordHash = await bcrypt.hash("Password123!", 10);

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
          firstName: account.firstName,
          lastName: account.lastName,
          userName: account.userName,
          location: account.location,
          bio: account.bio,
          // Preserve an existing uploaded avatar.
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
    // 3. DESTINATIONS + IMAGES
    // ==========================================

    // Images must exist in:
    // frontend/public/images/destinations/
    //
    // Database stores public URLs, not local file paths.

    const destinationsData = [
      {
        name: "Atlas Mountains",
        region: "High Atlas",
        location: "High Atlas, Morocco",
        category: "Mountain Adventure",
        description:
          "Discover breathtaking mountain views and peaceful hiking trails.",
        mainImageUrl: "/images/destinations/atlas-mountains.png",
      },
      {
        name: "Sahara Desert",
        region: "Draa-Tafilalet",
        location: "Merzouga, Morocco",
        category: "Desert Escape",
        description:
          "Explore golden dunes, beautiful sunsets, and unforgettable desert nights.",
        mainImageUrl: "/images/destinations/sahara.png",
      },
      {
        name: "Akchour",
        region: "Tanger-Tetouan-Al Hoceima",
        location: "Chefchaouen, Morocco",
        category: "Nature Escape",
        description:
          "Enjoy crystal-clear rivers, green valleys, and stunning waterfalls.",
        mainImageUrl: "/images/destinations/akchour.png",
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
              // Update only the image for existing destinations.
              // Preserve teammates' other destination fields.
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

      console.log(
        `Destination: ${destination.name} | ${data.mainImageUrl}`,
      );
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
    title: "[Dashboard Demo] Akchour Hiking",
    creator: "test@example.com",
    destination: "Akchour",
    start: 10,
    end: 12,
    status: "PLANNED" as const,
    difficulty: "INTERMEDIATE" as const,
  },
  {
    title: "[Dashboard Demo] Merzouga Weekend",
    creator: "test@example.com",
    destination: "Sahara Desert",
    start: 25,
    end: 28,
    status: "PLANNED" as const,
    difficulty: "BEGINNER" as const,
  },
  {
    title: "[Dashboard Demo] Ifrane Memories",
    creator: "test@example.com",
    destination: "Atlas Mountains",
    start: -40,
    end: -38,
    status: "COMPLETED" as const,
    difficulty: "BEGINNER" as const,
  },
  {
    title: "[Dashboard Demo] Youssef Atlas Adventure",
    creator: "youssef@example.com",
    destination: "Atlas Mountains",
    start: 18,
    end: 21,
    status: "PLANNED" as const,
    difficulty: "INTERMEDIATE" as const,
  },
  {
    title: "[Dashboard Demo] Lina's Chefchaouen Escape",
    creator: "lina@example.com",
    destination: "Akchour",
    start: 15,
    end: 17,
    status: "PLANNED" as const,
    difficulty: "BEGINNER" as const,
  },
  {
    title: "[Dashboard Demo] Omar's Desert Adventure",
    creator: "omar@example.com",
    destination: "Sahara Desert",
    start: 30,
    end: 33,
    status: "PLANNED" as const,
    difficulty: "INTERMEDIATE" as const,
  },
  {
    title: "[Dashboard Demo] Fatima's Mountain Retreat",
    creator: "fatima.test@example.com",
    destination: "Atlas Mountains",
    start: 40,
    end: 42,
    status: "PLANNED" as const,
    difficulty: "BEGINNER" as const,
  },
  {
    title: "[Dashboard Demo] Sara's Nature Escape",
    creator: "sara.test@example.com",
    destination: "Akchour",
    start: 50,
    end: 52,
    status: "PLANNED" as const,
    difficulty: "INTERMEDIATE" as const,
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
          "Development-only trip for dashboard API testing.",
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

const tripMemberships = [
  {
    trip: "[Dashboard Demo] Akchour Hiking",
    members: [
      "youssef@example.com",
      "lina@example.com",
      "omar@example.com",
    ],
  },
  {
    trip: "[Dashboard Demo] Merzouga Weekend",
    members: [
      "youssef@example.com",
      "fatima.test@example.com",
      "sara.test@example.com",
    ],
  },
  {
    trip: "[Dashboard Demo] Ifrane Memories",
    members: [
      "youssef@example.com",
      "lina@example.com",
    ],
  },
  {
    trip: "[Dashboard Demo] Youssef Atlas Adventure",
    members: [
      "test@example.com",
      "lina@example.com",
      "omar@example.com",
    ],
  },
  {
    trip: "[Dashboard Demo] Lina's Chefchaouen Escape",
    members: [
      "test@example.com",
      "fatima.test@example.com",
      "sara.test@example.com",
    ],
  },
  {
    trip: "[Dashboard Demo] Omar's Desert Adventure",
    members: [
      "test@example.com",
      "youssef@example.com",
      "sara.test@example.com",
    ],
  },
  {
    trip: "[Dashboard Demo] Fatima's Mountain Retreat",
    members: [
      "lina@example.com",
      "omar@example.com",
      "sara.test@example.com",
    ],
  },
  {
    trip: "[Dashboard Demo] Sara's Nature Escape",
    members: [
      "test@example.com",
      "youssef@example.com",
      "fatima.test@example.com",
    ],
  },
];

for (const membership of tripMemberships) {
  const tripId = tripIds.get(membership.trip);

  if (!tripId) {
    throw new Error(`Missing demo trip: ${membership.trip}`);
  }

  for (const memberEmail of membership.members) {
    const memberId = id(memberEmail);

    await prisma.tripParticipant.upsert({
      where: {
        userId_tripId: {
          userId: memberId,
          tripId,
        },
      },
      update: {
        status: "ACCEPTED",
      },
      create: {
        userId: memberId,
        tripId,
        status: "ACCEPTED",
      },
    });
  }
}

    // ==========================================
// 6. FRIENDSHIPS
// ==========================================

const friends = [
  {
    sender: "test@example.com",
    receiver: "youssef@example.com",
  },
  {
    sender: "lina@example.com",
    receiver: "test@example.com",
  },
  {
    sender: "test@example.com",
    receiver: "omar@example.com",
  },
  {
    sender: "youssef@example.com",
    receiver: "omar@example.com",
  },
  {
    sender: "lina@example.com",
    receiver: "fatima.test@example.com",
  },
  {
    sender: "fatima.test@example.com",
    receiver: "sara.test@example.com",
  },
  {
    sender: "sara.test@example.com",
    receiver: "youssef@example.com",
  },
  {
    sender: "omar@example.com",
    receiver: "sara.test@example.com",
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
      status: "ACCEPTED",
    },
    create: {
      senderId: id(friend.sender),
      receiverId: id(friend.receiver),
      status: "ACCEPTED",
    },
  });
}

    // ==========================================
    // 7. POSTS / SHARED MEMORIES
    // ==========================================

    // Personal posts for all demo users.
    // These posts have no trip or community.

    const postsData = [
      {
        author: "test@example.com",
        content: "[Dashboard Demo] First hiking memory in Ifrane!",
      },
      {
        author: "test@example.com",
        content: "[Dashboard Demo] Looking forward to my next adventure.",
      },
      {
        author: "youssef@example.com",
        content: "[Dashboard Demo] Exploring the beautiful Atlas Mountains!",
      },
      {
        author: "youssef@example.com",
        content: "[Dashboard Demo] Nothing beats a weekend surrounded by nature.",
      },
      {
        author: "lina@example.com",
        content: "[Dashboard Demo] Discovered a beautiful hidden spot in Morocco.",
      },
      {
        author: "omar@example.com",
        content: "[Dashboard Demo] A new adventure, a new memory!",
      },
      {
        author: "fatima.test@example.com",
        content: "[Dashboard Demo] Enjoying the peaceful landscapes of Morocco.",
      },
      {
        author: "sara.test@example.com",
        content: "[Dashboard Demo] Collecting moments, not things.",
      },
    ];

    for (const postData of postsData) {
      const authorId = id(postData.author);

      const existing = await prisma.post.findFirst({
        where: {
          authorId,
          content: postData.content,
          tripId: null,
          communityId: null,
        },
      });

      if (!existing) {
        await prisma.post.create({
          data: {
            authorId,
            content: postData.content,
          },
        });
      }
    }

    // ==========================================
    // 8. DASHBOARD STATS VERIFICATION
    // ==========================================

    const salmaId = id("test@example.com");

    const ownedOrJoined = {
      OR: [
        {
          creatorId: salmaId,
        },
        {
          participants: {
            some: {
              userId: salmaId,
              status: "ACCEPTED" as const,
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
              status: "PLANNED",
              startDate: {
                gte: new Date(),
              },
            },
          ],
        },
      }),

      prisma.friendship.count({
        where: {
          status: "ACCEPTED",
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

    console.log("\n=================================");
    console.log("DASHBOARD SEED COMPLETED");
    console.log("=================================");

    console.log("Demo accounts:");

    for (const account of accounts) {
      console.log(`- ${account.email}`);
    }

    console.log("Password for NEW accounts: Password123!");

    console.log("Salma's Stats:", {
      myTrips,
      upcomingTrips,
      myFriends,
      sharedMemories,
    });

    console.log("Existing non-demo records preserved.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Dashboard seed failed:", error);
  process.exitCode = 1;
});
