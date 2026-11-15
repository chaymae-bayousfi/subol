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
       where: { name: 'ADMIN' },
       update: {},
       create: { name: 'ADMIN', description: 'Platform administrator' },
     });

     // Development-only accounts. All passwords are hashed with bcrypt.
     const usersData = [
       { email: 'fatima.test@example.com', firstName: 'Fatima', lastName: 'Test', userName: 'fatima_test', bio: 'Test account for chat development', location: 'Morocco' },
       { email: 'sara.test@example.com', firstName: 'Sara', lastName: 'Test', userName: 'sara_test', bio: 'Test account for chat development', location: 'Morocco' },
       { email: 'test@example.com', firstName: 'Salma', lastName: 'Amrani', userName: 'salma_test', bio: 'Hiking and discovering Morocco.', location: 'Agadir, Morocco' },
       { email: 'youssef@example.com', firstName: 'Youssef', lastName: 'Alaoui', userName: 'youssef_test', bio: 'Mountain lover and camping enthusiast.', location: 'Marrakech, Morocco' },
       { email: 'lina@example.com', firstName: 'Lina', lastName: 'Bennani', userName: 'lina_test', bio: 'Exploring nature and taking photos.', location: 'Casablanca, Morocco' },
       { email: 'omar@example.com', firstName: 'Omar', lastName: 'Idrissi', userName: 'omar_test', bio: 'Adventure trips and weekend escapes.', location: 'Rabat, Morocco' },
     ];

     const users: { user: { id: string; email: string } }[] = [];
     for (const userData of usersData) {
       const passwordHash = await bcrypt.hash('Password123!', 10);
       const user = await prisma.user.upsert({
         where: { email: userData.email },
         update: {},
         create: { email: userData.email, passwordHash, roleId: role.id },
       });
       const profile = await prisma.profile.upsert({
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
       users.push({ user });
       console.log(`User: ${user.email} | ${profile.userName} | ${user.id}`);
     }

     // Create 2 direct conversations for chat testing

//  const testConversations = [
//    {
//      user1: '772bc882-bfdc-48e6-a851-4eb6555298f5',
//      user2: '8bb65d57-d771-4246-9c01-998925ee5a13',
//      firstMessage: 'Hey! How are you?',
//    },
//    {
//      user1: '772bc882-bfdc-48e6-a851-4eb6555298f5',
//      user2: 'a6ba5709-e47d-4583-b572-e2794ff3ad78',
//      firstMessage: 'Hey! Want to plan a camping trip?',
//    },
//  ];

//  for (const conv of testConversations) {
//    const [userA, userB] = [conv.user1, conv.user2].sort();

//    const directKey = `${userA}:${userB}`;
//    await prisma.conversation.upsert({
//      where: {
//        directKey: directKey,
//      },
//      update: {},
//      create: {
//        type: 'DIRECT',
//        directKey: directKey,

//        members: {
//          create: [
//            {
//              userId: conv.user1,
//              role: 'MEMBER',
//            },
//            {
//              userId: conv.user2,
//              role: 'MEMBER',
//            },
//          ],
//        },

//        messages: {
//          create: {
//            senderId: conv.user1,
//            content: conv.firstMessage,
//          },
//        },
//      },
//    });

//   console.log(`Conversation created: ${conv.user1} <-> ${conv.user2}`);
// }

     // Seed destinations and related activities.
     const destinations=[
       {
         name:"Beach Makram",
         description: "Makram Beach is a hidden coastal escape surrounded by the beautiful Rif Mountains and the clear blue waters of the Mediterranean Sea. Known for its natural scenery  and peaceful atmosphere, it is an ideal destination for  visitors looking to disconnect from busy city life and  enjoy nature. Its secluded setting makes it especially appealing for relaxing by the sea, enjoying the sound of the waves, and spending quiet moments with family or friends.",
         season: "Summer",
         activities: ["swimming", "fishing", "walking"],
         region: "North",
         category: "Beach Escape",
         location: "Rouadi, Al Hoceima",
         duration: "From 1 to 3 Days",
       },
       {
         name:"Fahss Lmahr",
         description: "Discover the natural beauty of Fahs Lamhar, a peaceful mountain plateau near Tetouan, surrounded by green hills, rocky landscapes, and breathtaking views. Visitors can explore the area, enjoy the fresh mountain air, and hike up to  the summit of Jbel Lbyed (Jbel Labyad), where they can admire panoramic views of the surrounding mountains, the Mediterranean coast, and Smir Dam. It's a  perfect escape for hiking, photography",
         season: "Winter",
         activities: ["Hiking", "Photography", "Mountain Trekking"],
         region: "North",
         category: "Mountain Escape",
         location: "Tetouan, Village Sadina",
         duration: "From 1 to 3 Days",
       },
       {
         name:"Erg Chebbi",
         description: "Discover the breathtaking beauty of Merzouga-Erg Chebbi, where vast golden sand dunes stretch across the Sahara  Desert. Enjoy camel rides at sunset, try sandboarding on the dunes, or explore the desert on a 4*4 adventure. As night falls, relax at a desert camp, enjoy traditional  music, and admire the star-filled sky. It's a perfect  destination for adventure, peaceful moments, and an  unforgettable camping experience in Morocco.",
         season: "Spring/Autumn",
         activities: ["Stargazing", "Sandboarding", "Camel Trekking"],
         region: "South-East",
         category: "Desert Adventure",
         location: "Merzouga, Erg Chebbi",
         duration: "From 3 to 5 Days",
       }
     ]
     for(const destination of destinations){
       const existingDestination = await prisma.destination.findFirst({
         where:{
           name: destination.name,
         },
       });
     let savedDestination = existingDestination;
     if(!existingDestination){
           savedDestination = await prisma.destination.create({
             data:{
               name: destination.name,
               description:destination.description,
           season: destination.season,
           region: destination.region,
           category: destination.category,
           location: destination.location,
           duration: destination.duration,
         },
       });
     }
     for(const activityName of destination.activities){
       const existingActivity = await prisma.activity.findFirst({
         where:{
           name: activityName,
         },
       });
       let savedActivity = existingActivity;
       if(!savedActivity)
         savedActivity = await prisma.activity.create({
           data:{
             name: activityName,
           },
         });
         // await prisma.destinationActivity.upsert({
         //   where: {
         //     destinationId_activityId:{
         //       // destinationId:savedDestination.id,
         //       activityId: savedActivity.id,
         //     },
         //   },
         //   update: {},
         //   create:{
         //     destinationId: savedDestination.id,
         //     activityId: savedActivity.id,
         //   },
         // });
     }
     }


     // Associate each sample trip with its required main destination.
     const tripDestinations = [
       { trip: 'Agadir Coastal Adventure', name: 'Agadir', region: 'Souss-Massa' },
       { trip: 'Akchour Hiking Weekend', name: 'Akchour', region: 'Tanger-Tetouan-Al Hoceima' },
       { trip: 'Toubkal Mountain Trek', name: 'Toubkal', region: 'Marrakech-Safi' },
       { trip: 'Ourika Valley Escape', name: 'Ourika Valley', region: 'Marrakech-Safi' },
       { trip: 'Ifrane Nature Photography', name: 'Ifrane', region: 'Fes-Meknes' },
       { trip: 'Chefchaouen Trail Discovery', name: 'Chefchaouen', region: 'Tanger-Tetouan-Al Hoceima' },
       { trip: 'Rabat Beach Camping', name: 'Rabat', region: 'Rabat-Sale-Kenitra' },
       { trip: 'Dades Valley Expedition', name: 'Dades Valley', region: 'Draa-Tafilalet' },
     ];

     // 3. Define trips belonging to different users.
     // Sample dates are fixed; update them when testing upcoming trips.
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

       const destinationInfo = tripDestinations.find(
         (item) => item.trip === tripData.title,
       );
       if (!destinationInfo) {
         throw new Error(`Destination not configured for: ${tripData.title}`);
       }

       let mainDestination = await prisma.destination.findFirst({
         where: { name: destinationInfo.name },
       });
       if (!mainDestination) {
         mainDestination = await prisma.destination.create({
           data: {
             name: destinationInfo.name,
             description: `Discover ${destinationInfo.name} in Morocco.`,
             region: destinationInfo.region,
           },
         });
       }

    //   const trip = await prisma.trip.create({
    //   data: {
    //     ...tripFields,
    //     creatorId: creator.user.id,
    //     startDate: new Date(tripFields.startDate),
    //     endDate: new Date(tripFields.endDate),
    //     mainDestination: {
    //       connect: {
    //         id: destinations.id,
    //       },
    //     },
    //   },
    // });

    //   console.log(`Trip created: ${trip.title} | ${trip.id}`);
     }

     console.log('\nSeed completed successfully!');
     console.log(`Users: ${users.length}`);
     console.log("New test accounts use Password123! (development only).");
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