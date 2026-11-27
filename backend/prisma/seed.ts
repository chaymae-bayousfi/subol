// import "dotenv/config";
// import * as bcrypt from "bcrypt";
// import { PrismaPg } from "@prisma/adapter-pg";
// import { PrismaClient } from "../src/generated/prisma/client";

// const connectionString = process.env.DATABASE_URL;

// if (!connectionString) {
//   throw new Error("DATABASE_URL is missing. Check your backend/root .env file.");
// }

// const prisma = new PrismaClient({
//   adapter: new PrismaPg({ connectionString }),
// });

// const PASSWORD = "Password123!";

// function daysFromNow(days: number, hour = 9): Date {
//   const date = new Date();
//   date.setDate(date.getDate() + days);
//   date.setHours(hour, 0, 0, 0);
//   return date;
// }

// function getAccountId(users: Map<string, string>, email: string): string {
//   const id = users.get(email);
//   if (!id) throw new Error(`Seed account not found: ${email}`);
//   return id;
// }

// async function main() {
//   console.log("Starting SUBOL development seed...");

//   // ------------------------------------------------------------
//   // 1. ROLES
//   // ------------------------------------------------------------
//   const userRole = await prisma.role.upsert({
//     where: { name: "USER" },
//     update: {},
//     create: { name: "USER", description: "Regular platform user" },
//   });

//   const adminRole = await prisma.role.upsert({
//     where: { name: "ADMIN" },
//     update: {},
//     create: { name: "ADMIN", description: "Platform administrator" },
//   });

//   // ------------------------------------------------------------
//   // 2. USERS + PROFILES
//   // All accounts use the same development password.
//   // Existing passwords are not overwritten when the seed is rerun.
//   // ------------------------------------------------------------
//   const accounts = [
//     {
//       email: "test@example.com",
//       firstName: "Salma",
//       lastName: "Amrani",
//       userName: "salma_test",
//       location: "Agadir, Morocco",
//       bio: "Travel enthusiast exploring Morocco one destination at a time.",
//       role: "USER",
//     },
//     {
//       email: "youssef@example.com",
//       firstName: "Youssef",
//       lastName: "Alaoui",
//       userName: "youssef_test",
//       location: "Marrakech, Morocco",
//       bio: "Mountain lover, hiker, and camping enthusiast.",
//       role: "USER",
//     },
//     {
//       email: "lina@example.com",
//       firstName: "Lina",
//       lastName: "Bennani",
//       userName: "lina_test",
//       location: "Casablanca, Morocco",
//       bio: "Photographer who loves nature and discovering hidden places.",
//       role: "USER",
//     },
//     {
//       email: "omar@example.com",
//       firstName: "Omar",
//       lastName: "Idrissi",
//       userName: "omar_test",
//       location: "Rabat, Morocco",
//       bio: "Adventure trips, weekend escapes, and good company.",
//       role: "USER",
//     },
//     {
//       email: "fatima.test@example.com",
//       firstName: "Fatima",
//       lastName: "Test",
//       userName: "fatima_test",
//       location: "Fes, Morocco",
//       bio: "Culture, food, and beautiful landscapes.",
//       role: "USER",
//     },
//     {
//       email: "sara.test@example.com",
//       firstName: "Sara",
//       lastName: "Test",
//       userName: "sara_test",
//       location: "Tangier, Morocco",
//       bio: "Always ready for a new road trip.",
//       role: "USER",
//     },
//     {
//       email: "admin@example.com",
//       firstName: "Subol",
//       lastName: "Admin",
//       userName: "subol_admin",
//       location: "Morocco",
//       bio: "SUBOL development administrator.",
//       role: "ADMIN",
//     },
//   ] as const;

//   const passwordHash = await bcrypt.hash(PASSWORD, 10);
//   const userIds = new Map<string, string>();

//   for (const account of accounts) {
//     const roleId = account.role === "ADMIN" ? adminRole.id : userRole.id;

//     const user = await prisma.user.upsert({
//       where: { email: account.email },
//       update: { roleId, isActive: true },
//       create: {
//         email: account.email,
//         passwordHash,
//         roleId,
//         isActive: true,
//       },
//     });

//     await prisma.profile.upsert({
//       where: { userId: user.id },
//       update: {
//         firstName: account.firstName,
//         lastName: account.lastName,
//         userName: account.userName,
//         bio: account.bio,
//         location: account.location,
//       },
//       create: {
//         userId: user.id,
//         firstName: account.firstName,
//         lastName: account.lastName,
//         userName: account.userName,
//         bio: account.bio,
//         location: account.location,
//       },
//     });

//     userIds.set(account.email, user.id);
//   }

//   const id = (email: string) => getAccountId(userIds, email);

//   // ------------------------------------------------------------
//   // 3. DESTINATIONS
//   // ------------------------------------------------------------
//   const destinationsData = [
//     {
//       name: "Atlas Mountains",
//       description: "Mountain villages, panoramic views, and hiking trails.",
//       region: "High Atlas",
//       location: "Imlil, Morocco",
//       latitude: 31.1376,
//       longitude: -7.919,
//       season: "Spring and autumn",
//       category: "Mountain Adventure",
//       duration: "2-4 days",
//       difficulty: "INTERMEDIATE" as const,
//     },
//     {
//       name: "Sahara Desert",
//       description: "Golden dunes, desert camps, and unforgettable sunsets.",
//       region: "Draa-Tafilalet",
//       location: "Merzouga, Morocco",
//       latitude: 31.0802,
//       longitude: -4.0134,
//       season: "Autumn and winter",
//       category: "Desert Escape",
//       duration: "2-3 days",
//       difficulty: "BEGINNER" as const,
//     },
//     {
//       name: "Akchour",
//       description: "Waterfalls, green valleys, and beautiful mountain paths.",
//       region: "Tanger-Tetouan-Al Hoceima",
//       location: "Chefchaouen, Morocco",
//       latitude: 35.2458,
//       longitude: -5.1792,
//       season: "Spring and summer",
//       category: "Nature Escape",
//       duration: "1-2 days",
//       difficulty: "INTERMEDIATE" as const,
//     },
//     {
//       name: "Essaouira",
//       description: "Coastal scenery, medina streets, and fresh sea air.",
//       region: "Marrakech-Safi",
//       location: "Essaouira, Morocco",
//       latitude: 31.5085,
//       longitude: -9.7595,
//       season: "All year",
//       category: "Coastal",
//       duration: "2 days",
//       difficulty: "BEGINNER" as const,
//     },
//     {
//       name: "Ifrane",
//       description: "Cedar forests, lakes, and cool mountain landscapes.",
//       region: "Fes-Meknes",
//       location: "Ifrane, Morocco",
//       latitude: 33.5228,
//       longitude: -5.1109,
//       season: "Spring and winter",
//       category: "Forest and Nature",
//       duration: "1-2 days",
//       difficulty: "BEGINNER" as const,
//     },
//     {
//       name: "Todra Gorge",
//       description: "Dramatic limestone cliffs and scenic walking routes.",
//       region: "Draa-Tafilalet",
//       location: "Tinghir, Morocco",
//       latitude: 31.5892,
//       longitude: -5.5963,
//       season: "Spring and autumn",
//       category: "Hiking",
//       duration: "1-2 days",
//       difficulty: "INTERMEDIATE" as const,
//     },
//     {
//       name: "Ouzoud Waterfalls",
//       description: "A spectacular waterfall surrounded by olive groves.",
//       region: "Beni Mellal-Khenifra",
//       location: "Azilal, Morocco",
//       latitude: 32.015,
//       longitude: -6.7193,
//       season: "Spring and summer",
//       category: "Waterfall",
//       duration: "1 day",
//       difficulty: "BEGINNER" as const,
//     },
//   ];

//   const destinationIds = new Map<string, string>();

//   for (const data of destinationsData) {
//     const existing = await prisma.destination.findFirst({
//       where: { name: data.name },
//     });

//     const destination = existing
//       ? await prisma.destination.update({
//           where: { id: existing.id },
//           data: {
//             description: data.description,
//             region: data.region,
//             location: data.location,
//             latitude: data.latitude,
//             longitude: data.longitude,
//             season: data.season,
//             category: data.category,
//             duration: data.duration,
//             difficulty: data.difficulty,
//           },
//         })
//       : await prisma.destination.create({ data });

//     destinationIds.set(data.name, destination.id);
//   }

//   const destinationId = (name: string): string => {
//     const value = destinationIds.get(name);
//     if (!value) throw new Error(`Unknown destination: ${name}`);
//     return value;
//   };

//   // ------------------------------------------------------------
//   // 4. ACTIVITIES + DESTINATION/ACTIVITY RELATIONS
//   // ------------------------------------------------------------
//   const activitiesData = [
//     {
//       name: "Hiking",
//       description: "Explore trails and enjoy mountain scenery.",
//       difficulty: "INTERMEDIATE" as const,
//       destinations: ["Atlas Mountains", "Akchour", "Todra Gorge"],
//     },
//     {
//       name: "Camping",
//       description: "Spend a night outdoors and enjoy the landscape.",
//       difficulty: "BEGINNER" as const,
//       destinations: ["Atlas Mountains", "Sahara Desert", "Ifrane"],
//     },
//     {
//       name: "Photography",
//       description: "Capture landscapes, architecture, and local life.",
//       difficulty: "BEGINNER" as const,
//       destinations: ["Sahara Desert", "Akchour", "Essaouira", "Ouzoud Waterfalls"],
//     },
//     {
//       name: "Swimming",
//       description: "Enjoy a refreshing swim where conditions permit.",
//       difficulty: "BEGINNER" as const,
//       destinations: ["Akchour", "Ouzoud Waterfalls"],
//     },
//     {
//       name: "Cultural Visit",
//       description: "Discover local history, food, and traditions.",
//       difficulty: "BEGINNER" as const,
//       destinations: ["Essaouira", "Ifrane", "Sahara Desert"],
//     },
//     {
//       name: "Rock Climbing",
//       description: "Try climbing on suitable routes with proper equipment.",
//       difficulty: "EXPERT" as const,
//       destinations: ["Todra Gorge", "Atlas Mountains"],
//     },
//   ];

//   const activityIds = new Map<string, string>();

//   for (const data of activitiesData) {
//     const existing = await prisma.activity.findFirst({
//       where: { name: data.name },
//     });

//     const activity = existing
//       ? await prisma.activity.update({
//           where: { id: existing.id },
//           data: {
//             description: data.description,
//             difficulty: data.difficulty,
//           },
//         })
//       : await prisma.activity.create({
//           data: {
//             name: data.name,
//             description: data.description,
//             difficulty: data.difficulty,
//           },
//         });

//     activityIds.set(data.name, activity.id);

//     for (const destinationName of data.destinations) {
//       await prisma.destinationActivity.upsert({
//         where: {
//           destinationId_activityId: {
//             destinationId: destinationId(destinationName),
//             activityId: activity.id,
//           },
//         },
//         update: {},
//         create: {
//           destinationId: destinationId(destinationName),
//           activityId: activity.id,
//         },
//       });
//     }
//   }

//   const activityId = (name: string): string => {
//     const value = activityIds.get(name);
//     if (!value) throw new Error(`Unknown activity: ${name}`);
//     return value;
//   };

//   // ------------------------------------------------------------
//   // 5. TRIPS + ITINERARIES
//   // One demo trip per account. The dates are relative to today,
//   // so the seed remains useful when run later.
//   // ------------------------------------------------------------
//   const tripsData = [
//     {
//       title: "[SUBOL Demo] Atlas Mountain Escape",
//       creator: "test@example.com",
//       destination: "Atlas Mountains",
//       start: 14,
//       end: 16,
//       status: "PLANNED" as const,
//       difficulty: "INTERMEDIATE" as const,
//       members: ["youssef@example.com", "lina@example.com"],
//       itinerary: [
//         { title: "Arrive in Imlil", description: "Meet the group and explore the village.", day: 0, activity: "Cultural Visit" },
//         { title: "Mountain trail", description: "A guided hike with scenic viewpoints.", day: 1, activity: "Hiking" },
//         { title: "Outdoor evening", description: "Relax and enjoy the mountain atmosphere.", day: 2, activity: "Camping" },
//       ],
//     },
//     {
//       title: "[SUBOL Demo] Merzouga Desert Weekend",
//       creator: "youssef@example.com",
//       destination: "Sahara Desert",
//       start: 25,
//       end: 27,
//       status: "PLANNED" as const,
//       difficulty: "BEGINNER" as const,
//       members: ["test@example.com", "omar@example.com"],
//       itinerary: [
//         { title: "Desert arrival", description: "Settle in and enjoy the sunset.", day: 0, activity: "Photography" },
//         { title: "Explore the dunes", description: "Discover the desert with a local guide.", day: 1, activity: "Cultural Visit" },
//       ],
//     },
//     {
//       title: "[SUBOL Demo] Akchour Waterfalls",
//       creator: "lina@example.com",
//       destination: "Akchour",
//       start: -18,
//       end: -16,
//       status: "COMPLETED" as const,
//       difficulty: "INTERMEDIATE" as const,
//       members: ["test@example.com", "sara.test@example.com"],
//       itinerary: [
//         { title: "Valley walk", description: "Follow the river through the green valley.", day: 0, activity: "Hiking" },
//         { title: "Waterfall visit", description: "Enjoy the waterfall and take photos.", day: 1, activity: "Photography" },
//       ],
//     },
//     {
//       title: "[SUBOL Demo] Essaouira Coastal Days",
//       creator: "omar@example.com",
//       destination: "Essaouira",
//       start: -2,
//       end: 2,
//       status: "IN_PROGRESS" as const,
//       difficulty: "BEGINNER" as const,
//       members: ["fatima.test@example.com", "test@example.com"],
//       itinerary: [
//         { title: "Explore the medina", description: "Walk through the old town and visit local shops.", day: 0, activity: "Cultural Visit" },
//         { title: "Coastal photography", description: "Capture the ocean and harbor.", day: 1, activity: "Photography" },
//       ],
//     },
//     {
//       title: "[SUBOL Demo] Ifrane Forest Retreat",
//       creator: "fatima.test@example.com",
//       destination: "Ifrane",
//       start: -45,
//       end: -43,
//       status: "COMPLETED" as const,
//       difficulty: "BEGINNER" as const,
//       members: ["sara.test@example.com"],
//       itinerary: [
//         { title: "Cedar forest walk", description: "Explore the forest trails.", day: 0, activity: "Hiking" },
//         { title: "Camping evening", description: "Enjoy a quiet evening outdoors.", day: 1, activity: "Camping" },
//       ],
//     },
//     {
//       title: "[SUBOL Demo] Todra Gorge Adventure",
//       creator: "sara.test@example.com",
//       destination: "Todra Gorge",
//       start: 35,
//       end: 37,
//       status: "PLANNED" as const,
//       difficulty: "EXPERT" as const,
//       members: ["youssef@example.com", "omar@example.com"],
//       itinerary: [
//         { title: "Gorge exploration", description: "Explore the gorge and its viewpoints.", day: 0, activity: "Hiking" },
//         { title: "Climbing session", description: "Climb only with qualified supervision and suitable equipment.", day: 1, activity: "Rock Climbing" },
//       ],
//     },
//     {
//       title: "[SUBOL Demo] Ouzoud Day Trip",
//       creator: "admin@example.com",
//       destination: "Ouzoud Waterfalls",
//       start: 55,
//       end: 55,
//       status: "PLANNED" as const,
//       difficulty: "BEGINNER" as const,
//       members: ["test@example.com", "lina@example.com", "fatima.test@example.com"],
//       itinerary: [
//         { title: "Waterfall viewpoint", description: "Visit the viewpoints and enjoy the scenery.", day: 0, activity: "Photography" },
//       ],
//     },
//   ];

//   const tripIds = new Map<string, string>();

//   for (const data of tripsData) {
//     const creatorId = id(data.creator);
//     const existing = await prisma.trip.findFirst({
//       where: { title: data.title, creatorId },
//     });

//     const tripStart = daysFromNow(data.start, 9);
//     const tripEnd = daysFromNow(data.end, 18);

//     const trip = existing
//       ? await prisma.trip.update({
//           where: { id: existing.id },
//           data: {
//             description: `A SUBOL demo trip to ${data.destination}. Join fellow travelers and discover Morocco together.`,
//             startDate: tripStart,
//             endDate: tripEnd,
//             status: data.status,
//             difficulty: data.difficulty,
//             maxParticipants: 12,
//             mainDestinationId: destinationId(data.destination),
//           },
//         })
//       : await prisma.trip.create({
//           data: {
//             title: data.title,
//             description: `A SUBOL demo trip to ${data.destination}. Join fellow travelers and discover Morocco together.`,
//             startDate: tripStart,
//             endDate: tripEnd,
//             status: data.status,
//             difficulty: data.difficulty,
//             maxParticipants: 12,
//             creatorId,
//             mainDestinationId: destinationId(data.destination),
//           },
//         });

//     tripIds.set(data.title, trip.id);

//     for (const [index, item] of data.itinerary.entries()) {
//       const startAt = daysFromNow(data.start + item.day, 9 + index);
//       const endAt = new Date(startAt.getTime() + 2 * 60 * 60 * 1000);

//       await prisma.itineraryItem.upsert({
//         where: {
//           tripId_order: {
//             tripId: trip.id,
//             order: index + 1,
//           },
//         },
//         update: {
//           title: item.title,
//           description: item.description,
//           startAt,
//           endAt,
//           destinationId: destinationId(data.destination),
//           activityId: activityId(item.activity),
//         },
//         create: {
//           tripId: trip.id,
//           order: index + 1,
//           title: item.title,
//           description: item.description,
//           startAt,
//           endAt,
//           destinationId: destinationId(data.destination),
//           activityId: activityId(item.activity),
//         },
//       });
//     }

//     // Add only invited users as participants. The creator is not
//     // inserted here because the creator is already represented by creatorId.
//     for (const email of data.members) {
//       await prisma.tripParticipant.upsert({
//         where: {
//           userId_tripId: {
//             userId: id(email),
//             tripId: trip.id,
//           },
//         },
//         update: { status: "ACCEPTED" },
//         create: {
//           userId: id(email),
//           tripId: trip.id,
//           status: "ACCEPTED",
//         },
//       });
//     }
//   }

//   // ------------------------------------------------------------
//   // 6. FRIENDSHIPS
//   // ------------------------------------------------------------
//   const friendships = [
//     ["test@example.com", "youssef@example.com", "ACCEPTED"],
//     ["test@example.com", "lina@example.com", "ACCEPTED"],
//     ["omar@example.com", "test@example.com", "ACCEPTED"],
//     ["fatima.test@example.com", "sara.test@example.com", "ACCEPTED"],
//     ["youssef@example.com", "sara.test@example.com", "PENDING"],
//     ["lina@example.com", "fatima.test@example.com", "PENDING"],
//   ] as const;

//   for (const [sender, receiver, status] of friendships) {
//     await prisma.friendship.upsert({
//       where: {
//         senderId_receiverId: {
//           senderId: id(sender),
//           receiverId: id(receiver),
//         },
//       },
//       update: { status },
//       create: {
//         senderId: id(sender),
//         receiverId: id(receiver),
//         status,
//       },
//     });
//   }

//   // A blocked relationship is represented by the schema's BLOCKED
//   // friendship status. This is a demo record, not a separate Block model.
//   await prisma.friendship.upsert({
//     where: {
//       senderId_receiverId: {
//         senderId: id("omar@example.com"),
//         receiverId: id("sara.test@example.com"),
//       },
//     },
//     update: { status: "BLOCKED" },
//     create: {
//       senderId: id("omar@example.com"),
//       receiverId: id("sara.test@example.com"),
//       status: "BLOCKED",
//     },
//   });

//   // ------------------------------------------------------------
//   // 7. PERSONAL POSTS + TRIP POSTS
//   // ------------------------------------------------------------
//   const postRecords: { id: string; authorId: string; tripId: string | null }[] = [];

//   const personalPosts = [
//     ["test@example.com", "A beautiful morning in Morocco. I cannot wait for the next adventure!"],
//     ["youssef@example.com", "The mountains always remind me to slow down and enjoy the journey."],
//     ["lina@example.com", "A few moments from my latest photography walk."],
//     ["omar@example.com", "Planning a new coastal escape. Who is coming?"],
//     ["fatima.test@example.com", "Discovering local food and hidden streets is my favorite way to travel."],
//     ["sara.test@example.com", "New places, new people, and stories worth remembering."],
//     ["admin@example.com", "Welcome to the SUBOL demo community space!"],
//   ] as const;

//   for (const [email, content] of personalPosts) {
//     const authorId = id(email);
//     let post = await prisma.post.findFirst({
//       where: { authorId, content, tripId: null },
//     });

//     if (!post) {
//       post = await prisma.post.create({
//         data: { authorId, content },
//       });
//     }

//     postRecords.push({ id: post.id, authorId, tripId: null });
//   }

//   const tripPosts = [
//     {
//       title: "[SUBOL Demo] Atlas Mountain Escape",
//       email: "test@example.com",
//       content: "Our Atlas Mountains trip is coming up! Looking forward to the trails and views.",
//     },
//     {
//       title: "[SUBOL Demo] Merzouga Desert Weekend",
//       email: "youssef@example.com",
//       content: "The desert sunset is going to be unforgettable. Trip preparations have started!",
//     },
//     {
//       title: "[SUBOL Demo] Akchour Waterfalls",
//       email: "lina@example.com",
//       content: "Sharing a memory from our Akchour adventure. The waterfall was worth the hike.",
//     },
//     {
//       title: "[SUBOL Demo] Essaouira Coastal Days",
//       email: "omar@example.com",
//       content: "We are enjoying the coast. The medina and ocean views are beautiful.",
//     },
//   ];

//   for (const data of tripPosts) {
//     const tripId = tripIds.get(data.title);
//     if (!tripId) continue;

//     const authorId = id(data.email);
//     let post = await prisma.post.findFirst({
//       where: { authorId, tripId, content: data.content },
//     });

//     if (!post) {
//       post = await prisma.post.create({
//         data: { authorId, tripId, content: data.content },
//       });
//     }

//     postRecords.push({ id: post.id, authorId, tripId });
//   }

//   // ------------------------------------------------------------
//   // 8. POST LIKES + COMMENTS
//   // ------------------------------------------------------------
//   for (const post of postRecords) {
//     const possibleLikers = accounts
//       .map((account) => id(account.email))
//       .filter((userId) => userId !== post.authorId)
//       .slice(0, 3);

//     for (const userId of possibleLikers) {
//       await prisma.postLike.upsert({
//         where: {
//           userId_postId: {
//             userId,
//             postId: post.id,
//           },
//         },
//         update: {},
//         create: { userId, postId: post.id },
//       });
//     }

//     const commenterId = id("youssef@example.com");
//     if (commenterId !== post.authorId) {
//       const commentContent = "This looks amazing! Thanks for sharing.";
//       const existingComment = await prisma.postComment.findFirst({
//         where: {
//           postId: post.id,
//           userId: commenterId,
//           content: commentContent,
//         },
//       });

//       if (!existingComment) {
//         await prisma.postComment.create({
//           data: {
//             postId: post.id,
//             userId: commenterId,
//             content: commentContent,
//           },
//         });
//       }
//     }
//   }

//   // ------------------------------------------------------------
//   // 9. TRIP CHECKLIST ITEMS
//   // Your schema stores checklist definitions as categoryId + itemId.
//   // There is no separate checklist-category/item model in this schema.
//   // ------------------------------------------------------------
//   const checklistTemplates = [
//     { categoryId: 1, itemId: "identity-document" },
//     { categoryId: 1, itemId: "cash-and-bank-card" },
//     { categoryId: 2, itemId: "comfortable-shoes" },
//     { categoryId: 2, itemId: "weather-appropriate-clothes" },
//     { categoryId: 3, itemId: "water-bottle" },
//     { categoryId: 3, itemId: "first-aid-kit" },
//   ];

//   for (const tripId of tripIds.values()) {
//     for (const item of checklistTemplates) {
//       await prisma.tripChecklistItem.upsert({
//         where: {
//           tripId_categoryId_itemId: {
//             tripId,
//             categoryId: item.categoryId,
//             itemId: item.itemId,
//           },
//         },
//         update: {},
//         create: {
//           tripId,
//           categoryId: item.categoryId,
//           itemId: item.itemId,
//           checked: false,
//         },
//       });
//     }
//   }

//   // ------------------------------------------------------------
//   // 10. DIRECT + GROUP CONVERSATIONS AND MESSAGES
//   // ------------------------------------------------------------
//   const directConversations = [
//     {
//       first: "test@example.com",
//       second: "youssef@example.com",
//       message: "Hey! Are you ready for our next trip?",
//     },
//     {
//       first: "test@example.com",
//       second: "lina@example.com",
//       message: "I saw your latest travel photos. They look great!",
//     },
//     {
//       first: "omar@example.com",
//       second: "fatima.test@example.com",
//       message: "Let's plan something for the weekend.",
//     },
//   ];

//   for (const data of directConversations) {
//     const firstId = id(data.first);
//     const secondId = id(data.second);
//     const directKey = [firstId, secondId].sort().join(":");

//     const conversation = await prisma.conversation.upsert({
//       where: { directKey },
//       update: {},
//       create: {
//         type: "DIRECT",
//         directKey,
//         members: {
//           create: [
//             { userId: firstId, role: "ADMIN" },
//             { userId: secondId, role: "MEMBER" },
//           ],
//         },
//       },
//     });

//     await prisma.conversationMember.upsert({
//       where: {
//         conversationId_userId: {
//           conversationId: conversation.id,
//           userId: firstId,
//         },
//       },
//       update: {},
//       create: {
//         conversationId: conversation.id,
//         userId: firstId,
//         role: "ADMIN",
//       },
//     });

//     await prisma.conversationMember.upsert({
//       where: {
//         conversationId_userId: {
//           conversationId: conversation.id,
//           userId: secondId,
//         },
//       },
//       update: {},
//       create: {
//         conversationId: conversation.id,
//         userId: secondId,
//         role: "MEMBER",
//       },
//     });

//     const existingMessage = await prisma.message.findFirst({
//       where: {
//         conversationId: conversation.id,
//         senderId: firstId,
//         content: data.message,
//       },
//     });

//     if (!existingMessage) {
//       await prisma.message.create({
//         data: {
//           conversationId: conversation.id,
//           senderId: firstId,
//           content: data.message,
//         },
//       });
//     }
//   }

//   const groupName = "[SUBOL Demo] Morocco Explorers";
//   let groupConversation = await prisma.conversation.findFirst({
//     where: { type: "GROUP", name: groupName },
//   });

//   if (!groupConversation) {
//     groupConversation = await prisma.conversation.create({
//       data: {
//         type: "GROUP",
//         name: groupName,
//         members: {
//           create: [
//             { userId: id("test@example.com"), role: "ADMIN" },
//             { userId: id("youssef@example.com"), role: "MEMBER" },
//             { userId: id("lina@example.com"), role: "MEMBER" },
//             { userId: id("omar@example.com"), role: "MEMBER" },
//           ],
//         },
//       },
//     });
//   }

//   const groupMessage = "Welcome! Share your travel ideas and plans here.";
//   const existingGroupMessage = await prisma.message.findFirst({
//     where: {
//       conversationId: groupConversation.id,
//       senderId: id("test@example.com"),
//       content: groupMessage,
//     },
//   });

//   if (!existingGroupMessage) {
//     await prisma.message.create({
//       data: {
//         conversationId: groupConversation.id,
//         senderId: id("test@example.com"),
//         content: groupMessage,
//       },
//     });
//   }

//   // ------------------------------------------------------------
//   // 11. NOTIFICATIONS
//   // ------------------------------------------------------------
//   const notifications = [
//     {
//       email: "test@example.com",
//       type: "FRIEND_REQUEST" as const,
//       title: "New friend request",
//       message: "Youssef sent you a friend request.",
//       entityType: "friendship",
//       entityId: null,
//     },
//     {
//       email: "youssef@example.com",
//       type: "FRIEND_ACCEPTED" as const,
//       title: "Friend request accepted",
//       message: "Your friend request was accepted.",
//       entityType: "friendship",
//       entityId: null,
//     },
//     {
//       email: "lina@example.com",
//       type: "NEW_MESSAGE" as const,
//       title: "New message",
//       message: "You have a new demo message.",
//       entityType: "conversation",
//       entityId: null,
//     },
//     {
//       email: "omar@example.com",
//       type: "GROUP_ADDED" as const,
//       title: "Added to a group",
//       message: "You were added to Morocco Explorers.",
//       entityType: "conversation",
//       entityId: groupConversation.id,
//     },
//   ];

//   for (const data of notifications) {
//     const existing = await prisma.notification.findFirst({
//       where: {
//         userId: id(data.email),
//         type: data.type,
//         title: data.title,
//         message: data.message,
//       },
//     });

//     if (!existing) {
//       await prisma.notification.create({
//         data: {
//           userId: id(data.email),
//           type: data.type,
//           title: data.title,
//           message: data.message,
//           entityType: data.entityType,
//           entityId: data.entityId,
//         },
//       });
//     }
//   }

//   // ------------------------------------------------------------
//   // 12. SUMMARY
//   // ------------------------------------------------------------
//   const [
//     userCount,
//     destinationCount,
//     activityCount,
//     tripCount,
//     postCount,
//     friendshipCount,
//     conversationCount,
//   ] = await Promise.all([
//     prisma.user.count(),
//     prisma.destination.count(),
//     prisma.activity.count(),
//     prisma.trip.count({ where: { title: { startsWith: "[SUBOL Demo]" } } }),
//     prisma.post.count(),
//     prisma.friendship.count(),
//     prisma.conversation.count(),
//   ]);

//   console.log("\n========================================");
//   console.log("SUBOL SEED COMPLETED");
//   console.log("========================================");
//   console.log("Demo login: test@example.com");
//   console.log(`Password: ${PASSWORD}`);
//   console.log("Admin login: admin@example.com");
//   console.log(`Password: ${PASSWORD}`);
//   console.log("----------------------------------------");
//   console.log({
//     users: userCount,
//     destinations: destinationCount,
//     activities: activityCount,
//     demoTrips: tripCount,
//     posts: postCount,
//     friendships: friendshipCount,
//     conversations: conversationCount,
//   });
//   console.log("Existing records were not deleted.");
//   console.log("========================================");
// }

// main()
//   .catch((error) => {
//     console.error("SUBOL seed failed:", error);
//     process.exitCode = 1;
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });





//=============================
// 1. INITIALIZE PRISMA 7 WITH POSTGRES ADAPTER
// ==========================================

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

// ==========================================
// 1. INITIALIZE PRISMA 7
// ==========================================

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is missing. Check your .env file."
  );
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});
// ==========================================
// 2. MAIN SEED FUNCTION
// ==========================================

async function main() {
  console.log("🌱 Starting chat seed...");

  // ==========================================
  // 3. CREATE USER ROLE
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
  // 4. HASH PASSWORD
  // ==========================================

  const passwordHash = await bcrypt.hash("Test123456!", 10);

  // ==========================================
  // 5. CREATE TEST USERS
  // ==========================================

  const usersData = [
    {
      email: "Ali@test.com",
      firstName: "Ali",
      lastName: "Test",
      userName: "Ali_test",
    },
    {
      email: "Ahmed@test.com",
      firstName: "Ahmed",
      lastName: "Test",
      userName: "Ahmed_test",
    },
    {
      email: "youssef@test.com",
      firstName: "Youssef",
      lastName: "Test",
      userName: "youssef_test",
    },
  ];

  const users = [];
  const existingProfiles = await prisma.profile.findMany({
  where: {
    userName: {
      in: usersData.map((user) => user.userName),
    },
  },
  select: {
    userId: true,
    userName: true,
    user: {
      select: {
        email: true,
      },
    },
  },
});

console.log("Existing usernames:", existingProfiles);

  for (const data of usersData) {
    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: {
        passwordHash,
        isActive: true,
      },
      create: {
        email: data.email,
        passwordHash,
        roleId: role.id,
        isActive: true,
        profile: {
          create: {
            firstName: data.firstName,
            lastName: data.lastName,
            userName: data.userName,
            bio: `Hello! I am ${data.firstName}.`,
            location: "Morocco",
          },
        },
      },
      include: {
        profile: true,
      },
    });

    // Create profile if the user already existed without one
    if (!user.profile) {
      await prisma.profile.create({
        data: {
          userId: user.id,
          firstName: data.firstName,
          lastName: data.lastName,
          userName: data.userName,
          bio: `Hello! I am ${data.firstName}.`,
          location: "Morocco",
        },
      });
    }

    users.push(user);
  }

  const [hajar, salma, youssef] = users;

  console.log("✅ Users created");

  // ==========================================
  // 6. CREATE ACCEPTED FRIENDSHIPS
  // ==========================================

  const friendshipPairs = [
    [hajar.id, salma.id],
    [hajar.id, youssef.id],
    [salma.id, youssef.id],
  ];

  for (const [senderId, receiverId] of friendshipPairs) {
    await prisma.friendship.upsert({
      where: {
        senderId_receiverId: {
          senderId,
          receiverId,
        },
      },
      update: {
        status: "ACCEPTED",
      },
      create: {
        senderId,
        receiverId,
        status: "ACCEPTED",
      },
    });
  }

  console.log("✅ Friendships created");

  // ==========================================
  // 7. CREATE DIRECT CONVERSATIONS
  // ==========================================

  async function createDirectConversation(
    userA: string,
    userB: string,
  ) {
    const sortedIds = [userA, userB].sort();
    const directKey = sortedIds.join(":");

    return prisma.conversation.upsert({
      where: { directKey },
      update: {},
      create: {
        type: "DIRECT",
        directKey,
        members: {
          create: [
            {
              userId: userA,
              role: "MEMBER",
            },
            {
              userId: userB,
              role: "MEMBER",
            },
          ],
        },
      },
    });
  }

  const direct1 = await createDirectConversation(
    hajar.id,
    salma.id,
  );

  const direct2 = await createDirectConversation(
    hajar.id,
    youssef.id,
  );

  console.log("✅ Direct conversations created");

  // ==========================================
  // 8. CREATE GROUP CONVERSATION
  // ==========================================

  const groupId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

  const group = await prisma.conversation.upsert({
    where: {
      id: groupId,
    },
    update: {},
    create: {
      id: groupId,
      type: "GROUP",
      name: "Morocco Travel Friends",
      members: {
        create: [
          {
            userId: hajar.id,
            role: "ADMIN",
          },
          {
            userId: salma.id,
            role: "MEMBER",
          },
          {
            userId: youssef.id,
            role: "MEMBER",
          },
        ],
      },
    },
  });

  console.log("✅ Group conversation created");

  // ==========================================
  // 9. CREATE TEST MESSAGES
  // ==========================================

  const messages = [
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
      conversationId: direct1.id,
      senderId: hajar.id,
      content: "Hey Salma! How are you?",
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
      conversationId: direct1.id,
      senderId: salma.id,
      content: "Hey Hajar! I'm good, what about you?",
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
      conversationId: direct1.id,
      senderId: hajar.id,
      content: "I'm great! Are you planning a trip soon?",
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb4",
      conversationId: direct2.id,
      senderId: youssef.id,
      content: "Hello Hajar! Let's plan a trip together.",
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb5",
      conversationId: group.id,
      senderId: hajar.id,
      content: "Welcome everyone! 🌍",
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb6",
      conversationId: group.id,
      senderId: salma.id,
      content: "Let's explore Morocco together!",
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb7",
      conversationId: group.id,
      senderId: youssef.id,
      content: "Sounds amazing! 🏔️",
    },
  ];

  for (const message of messages) {
    await prisma.message.upsert({
      where: {
        id: message.id,
      },
      update: {},
      create: message,
    });
  }

  console.log("✅ Messages created");

  // ==========================================
  // 10. DISPLAY TEST ACCOUNTS
  // ==========================================

  console.log("\n🎉 Chat seed completed successfully!");

  console.log("\n========== TEST ACCOUNTS ==========");
  console.log("Hajar:   hajar@test.com");
  console.log("Salma:   salma@test.com");
  console.log("Youssef: youssef@test.com");
  console.log("Password: Test123456!");
  console.log("===================================\n");
}

// ==========================================
// 11. EXECUTE SEED
// ==========================================

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
