
import dotenv from 'dotenv';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  PrismaClient,
  TripDifficulty,
  TripStatus,
  ParticipantStatus,
  Region,
  Season,
  ActivityCategory,
  FriendshipStatus,
  ConversationType,
  NotificationType,
  FileCategory,
} from '../src/generated/prisma/client.js';
import * as bcrypt from 'bcrypt';

// Load .env from the backend directory or its parent.
dotenv.config();
dotenv.config({
  path: path.resolve(process.cwd(), '../.env'),
});

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing. Check your .env file.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  }),
});

const PASSWORD = 'Password123!';
const MAIN_EMAIL = 'test@example.com';

const daysFromNow = (days: number): Date => {
  const date = new Date();
  date.setHours(9, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
};

async function main() {
  console.log('\n🌿 Starting SUBOL seed...\n');

  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  // ==========================================
  // 1. ROLES
  // ==========================================

  const userRole = await prisma.role.upsert({
    where: { name: 'USER' },
    update: {},
    create: {
      name: 'USER',
      description: 'Regular Subol user',
    },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      description: 'Subol administrator',
    },
  });

  // ==========================================
  // 2. USERS AND PROFILES
  // ==========================================

  const accountData = [
    {
      email: 'test@example.com',
      firstName: 'Salma',
      lastName: 'Amrani',
      userName: 'salma_test',
      location: 'Agadir, Morocco',
      bio: 'Adventure lover. Hiking, camping and discovering Morocco.',
      avatarUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
      roleId: userRole.id,
    },
    {
      email: 'youssef@example.com',
      firstName: 'Youssef',
      lastName: 'Alaoui',
      userName: 'youssef_test',
      location: 'Marrakech, Morocco',
      bio: 'Mountain explorer and professional adventurer.',
      avatarUrl:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
      roleId: userRole.id,
    },
    {
      email: 'lina@example.com',
      firstName: 'Lina',
      lastName: 'Bennani',
      userName: 'lina_test',
      location: 'Casablanca, Morocco',
      bio: 'Nature, photography and weekend trips.',
      avatarUrl:
        'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400',
      roleId: userRole.id,
    },
    {
      email: 'omar@example.com',
      firstName: 'Omar',
      lastName: 'Idrissi',
      userName: 'omar_test',
      location: 'Rabat, Morocco',
      bio: 'I love discovering new places.',
      avatarUrl:
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400',
      roleId: userRole.id,
    },
    {
      email: 'admin@subol.test',
      firstName: 'Subol',
      lastName: 'Admin',
      userName: 'subol_admin',
      location: 'Morocco',
      bio: 'Subol platform administrator.',
      avatarUrl: null,
      roleId: adminRole.id,
    },
  ];

  const users = new Map<string, string>();

  for (const account of accountData) {
    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        passwordHash,
        roleId: account.roleId,
        isActive: true,
      },
      create: {
        email: account.email,
        passwordHash,
        roleId: account.roleId,
        isActive: true,
      },
    });

    users.set(account.email, user.id);

    await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        firstName: account.firstName,
        lastName: account.lastName,
        userName: account.userName,
        location: account.location,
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
  }

  const uid = (email: string): string => {
    const id = users.get(email);

    if (!id) {
      throw new Error(`User not found in seed: ${email}`);
    }

    return id;
  };

  const mainId = uid(MAIN_EMAIL);

  console.log('👤 Created/found 5 users and profiles.');

  // ==========================================
  // 3. DESTINATIONS - EXACTLY 5
  // ==========================================

  const destinationData = [
    {
      name: 'Essaouira',
      description:
        'Discover the charming coastal city, historic medina and beautiful Atlantic beaches.',
      region: Region.MARRAKECH_SAFI,
      location: 'Essaouira, Morocco',
      category: 'Coastal Escape',
      season: Season.SPRING,
      duration: '2-3 days',
      difficulty: TripDifficulty.BEGINNER,
      latitude: 31.5085,
      longitude: -9.7595,
      image:
        'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1200',
    },
    {
      name: 'Marrakech',
      description:
        'Explore traditional markets, historic palaces and the vibrant atmosphere of Marrakech.',
      region: Region.MARRAKECH_SAFI,
      location: 'Marrakech, Morocco',
      category: 'Cultural Escape',
      season: Season.AUTUMN,
      duration: '2-4 days',
      difficulty: TripDifficulty.BEGINNER,
      latitude: 31.6295,
      longitude: -7.9811,
      image:
        'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1200',
    },
    {
      name: 'Legzira Beach',
      description:
        'Visit spectacular red rock arches and enjoy the Atlantic coastline.',
      region: Region.GUELMIM_OUED_NOUN,
      location: 'Sidi Ifni, Morocco',
      category: 'Beach Escape',
      season: Season.SUMMER,
      duration: '1-2 days',
      difficulty: TripDifficulty.BEGINNER,
      latitude: 29.4547,
      longitude: -10.115,
      image:
        'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=1200',
    },
    {
      name: 'Ouzoud Waterfalls',
      description:
        'Discover impressive waterfalls surrounded by green landscapes.',
      region: Region.BENI_MELLAAL_KHENIFRA,
      location: 'Azilal, Morocco',
      category: 'Nature Escape',
      season: Season.SPRING,
      duration: '1 day',
      difficulty: TripDifficulty.BEGINNER,
      latitude: 32.015,
      longitude: -6.7193,
      image:
        'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200',
    },
    {
      name: 'Merzouga',
      description:
        'Experience the Sahara, golden dunes and unforgettable desert sunsets.',
      region: Region.DRAA_TAFILALET,
      location: 'Merzouga, Morocco',
      category: 'Desert Adventure',
      season: Season.WINTER,
      duration: '2-3 days',
      difficulty: TripDifficulty.INTERMEDIATE,
      latitude: 31.0802,
      longitude: -4.0134,
      image:
        'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
    },
  ];

  const destinations = new Map<string, string>();

  for (const data of destinationData) {
    const existing = await prisma.destination.findFirst({
      where: { name: data.name },
    });

    const destination = existing
      ? await prisma.destination.update({
          where: { id: existing.id },
          data: {
            description: data.description,
            region: data.region,
            location: data.location,
            category: data.category,
            season: data.season,
            duration: data.duration,
            difficulty: data.difficulty,
            latitude: data.latitude,
            longitude: data.longitude,
            mainImageUrl: data.image,
          },
        })
      : await prisma.destination.create({
          data: {
            name: data.name,
            description: data.description,
            region: data.region,
            location: data.location,
            category: data.category,
            season: data.season,
            duration: data.duration,
            difficulty: data.difficulty,
            latitude: data.latitude,
            longitude: data.longitude,
            mainImageUrl: data.image,
          },
        });

    destinations.set(data.name, destination.id);

    const imageExists = await prisma.destinationImage.findFirst({
      where: {
        destinationId: destination.id,
        imageUrl: data.image,
      },
    });

    if (!imageExists) {
      await prisma.destinationImage.create({
        data: {
          destinationId: destination.id,
          imageUrl: data.image,
        },
      });
    }
  }

  const did = (name: string): string => {
    const id = destinations.get(name);

    if (!id) {
      throw new Error(`Destination not found in seed: ${name}`);
    }

    return id;
  };

  console.log('📍 Created/found 5 destinations.');

  // ==========================================
  // 4. ACTIVITIES - EXACTLY 5
  // ==========================================

  const activitiesData = [
    {
      name: 'Hiking',
      description: 'Explore mountain trails on foot.',
      category: ActivityCategory.MOUNTAIN_SPORTS,
      difficulty: TripDifficulty.BEGINNER,
      location: 'Mountains and nature trails',
    },
    {
      name: 'Camping',
      description: 'Spend a night outdoors surrounded by nature.',
      category: ActivityCategory.RELAXATION,
      difficulty: TripDifficulty.BEGINNER,
      location: 'Outdoor camping areas',
    },
    {
      name: 'Trekking',
      description: 'Enjoy long-distance walking through natural landscapes.',
      category: ActivityCategory.MOUNTAIN_SPORTS,
      difficulty: TripDifficulty.INTERMEDIATE,
      location: 'Mountain trails',
    },
    {
      name: 'Swimming',
      description: 'Enjoy swimming in natural water.',
      category: ActivityCategory.WATER_SPORTS,
      difficulty: TripDifficulty.BEGINNER,
      location: 'Beaches and natural pools',
    },
    {
      name: 'Photography',
      description: 'Capture beautiful landscapes and travel memories.',
      category: ActivityCategory.RELAXATION,
      difficulty: TripDifficulty.BEGINNER,
      location: 'Outdoor locations',
    },
  ];

  const activities = new Map<string, string>();

  for (const data of activitiesData) {
    const existing = await prisma.activity.findFirst({
      where: { name: data.name },
    });

    const activity = existing
      ? await prisma.activity.update({
          where: { id: existing.id },
          data: {
            description: data.description,
            category: data.category,
            difficulty: data.difficulty,
            location: data.location,
          },
        })
      : await prisma.activity.create({
          data,
        });

    activities.set(data.name, activity.id);
  }

  const aid = (name: string): string => {
    const id = activities.get(name);

    if (!id) {
      throw new Error(`Activity not found in seed: ${name}`);
    }

    return id;
  };

  console.log('🥾 Created/found 5 activities.');

  // ==========================================
  // 5. DESTINATION-ACTIVITY RELATIONS
  // ==========================================

  const destinationActivityData = [
    ['Essaouira', 'Swimming'],
    ['Marrakech', 'Photography'],
    ['Legzira Beach', 'Swimming'],
    ['Ouzoud Waterfalls', 'Hiking'],
    ['Merzouga', 'Camping'],
  ] as const;

  for (const [destinationName, activityName] of destinationActivityData) {
    await prisma.destinationActivity.upsert({
      where: {
        destinationId_activityId: {
          destinationId: did(destinationName),
          activityId: aid(activityName),
        },
      },
      update: {},
      create: {
        destinationId: did(destinationName),
        activityId: aid(activityName),
      },
    });
  }

  // ==========================================
  // 6. FRIENDSHIPS - EXACTLY 5
  // ==========================================

  const friendshipData = [
    {
      sender: MAIN_EMAIL,
      receiver: 'youssef@example.com',
      status: FriendshipStatus.ACCEPTED,
    },
    {
      sender: MAIN_EMAIL,
      receiver: 'lina@example.com',
      status: FriendshipStatus.ACCEPTED,
    },
    {
      sender: MAIN_EMAIL,
      receiver: 'omar@example.com',
      status: FriendshipStatus.PENDING,
    },
    {
      sender: 'youssef@example.com',
      receiver: 'lina@example.com',
      status: FriendshipStatus.ACCEPTED,
    },
    {
      sender: 'omar@example.com',
      receiver: 'youssef@example.com',
      status: FriendshipStatus.PENDING,
    },
  ];

  for (const item of friendshipData) {
    const senderId = uid(item.sender);
    const receiverId = uid(item.receiver);

    await prisma.friendship.upsert({
      where: {
        senderId_receiverId: {
          senderId,
          receiverId,
        },
      },
      update: {
        status: item.status,
      },
      create: {
        senderId,
        receiverId,
        pairKey: [senderId, receiverId].sort().join(':'),
        status: item.status,
      },
    });
  }

  console.log('🤝 Created/found 5 friendships.');

  // ==========================================
  // 7. TRIPS - EXACTLY 5
  // ==========================================

  const tripData = [
    {
      title: 'Essaouira Coastal Adventure',
      creator: MAIN_EMAIL,
      destination: 'Essaouira',
      start: 10,
      end: 12,
      difficulty: TripDifficulty.BEGINNER,
      image:
        'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1200',
    },
    {
      title: 'Marrakech Cultural Escape',
      creator: 'youssef@example.com',
      destination: 'Marrakech',
      start: 15,
      end: 17,
      difficulty: TripDifficulty.BEGINNER,
      image:
        'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1200',
    },
    {
      title: 'Legzira Beach Weekend',
      creator: 'lina@example.com',
      destination: 'Legzira Beach',
      start: 20,
      end: 22,
      difficulty: TripDifficulty.BEGINNER,
      image:
        'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=1200',
    },
    {
      title: 'Ouzoud Nature Discovery',
      creator: 'omar@example.com',
      destination: 'Ouzoud Waterfalls',
      start: 25,
      end: 27,
      difficulty: TripDifficulty.INTERMEDIATE,
      image:
        'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200',
    },
    {
      title: 'Merzouga Desert Adventure',
      creator: MAIN_EMAIL,
      destination: 'Merzouga',
      start: 30,
      end: 33,
      difficulty: TripDifficulty.INTERMEDIATE,
      image:
        'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
    },
  ];

  const trips = new Map<string, string>();

  for (const data of tripData) {
    const creatorId = uid(data.creator);

    const existing = await prisma.trip.findFirst({
      where: {
        title: data.title,
        creatorId,
      },
    });

    const fields = {
      description: `Join us for an unforgettable adventure: ${data.title}. Discover Morocco with Subol!`,
      startDate: daysFromNow(data.start),
      endDate: daysFromNow(data.end),
      status: TripStatus.PLANNED,
      difficulty: data.difficulty,
      mainDestinationId: did(data.destination),
      coverImageUrl: data.image,
      maxParticipants: 15,
    };

    const trip = existing
      ? await prisma.trip.update({
          where: { id: existing.id },
          data: fields,
        })
      : await prisma.trip.create({
          data: {
            ...fields,
            title: data.title,
            creatorId,
          },
        });

    trips.set(data.title, trip.id);
  }

  const tid = (name: string): string => {
    const id = trips.get(name);

    if (!id) {
      throw new Error(`Trip not found in seed: ${name}`);
    }

    return id;
  };

  console.log('🏕️ Created/found 5 trips.');

  // ==========================================
  // 8. TRIP PARTICIPANTS - 5
  // ==========================================

  const participantData = [
    {
      email: 'youssef@example.com',
      trip: 'Essaouira Coastal Adventure',
    },
    {
      email: 'lina@example.com',
      trip: 'Essaouira Coastal Adventure',
    },
    {
      email: 'omar@example.com',
      trip: 'Marrakech Cultural Escape',
    },
    {
      email: MAIN_EMAIL,
      trip: 'Legzira Beach Weekend',
    },
    {
      email: 'youssef@example.com',
      trip: 'Merzouga Desert Adventure',
    },
  ];

  for (const item of participantData) {
    await prisma.tripParticipant.upsert({
      where: {
        userId_tripId: {
          userId: uid(item.email),
          tripId: tid(item.trip),
        },
      },
      update: {
        status: ParticipantStatus.ACCEPTED,
      },
      create: {
        userId: uid(item.email),
        tripId: tid(item.trip),
        status: ParticipantStatus.ACCEPTED,
      },
    });
  }

  // ==========================================
  // 9. ITINERARY ITEMS - EXACTLY 5
  // ==========================================

  const itineraryData = [
    {
      trip: 'Essaouira Coastal Adventure',
      destination: 'Essaouira',
      activity: 'Swimming',
      title: 'Enjoy the Atlantic beach',
    },
    {
      trip: 'Marrakech Cultural Escape',
      destination: 'Marrakech',
      activity: 'Photography',
      title: 'Explore Marrakech and take photos',
    },
    {
      trip: 'Legzira Beach Weekend',
      destination: 'Legzira Beach',
      activity: 'Swimming',
      title: 'Discover Legzira beach',
    },
    {
      trip: 'Ouzoud Nature Discovery',
      destination: 'Ouzoud Waterfalls',
      activity: 'Hiking',
      title: 'Explore the waterfalls',
    },
    {
      trip: 'Merzouga Desert Adventure',
      destination: 'Merzouga',
      activity: 'Camping',
      title: 'Enjoy a night in the desert',
    },
  ];

  for (let i = 0; i < itineraryData.length; i++) {
    const item = itineraryData[i];
    const tripId = tid(item.trip);

    const existing = await prisma.itineraryItem.findFirst({
      where: {
        tripId,
        order: 1,
      },
    });

    const fields = {
      title: item.title,
      description: `Enjoy ${item.activity} during your trip.`,
      startAt: daysFromNow(tripData[i].start),
      endAt: daysFromNow(tripData[i].start + 1),
      destinationId: did(item.destination),
      activityId: aid(item.activity),
    };

    if (existing) {
      await prisma.itineraryItem.update({
        where: { id: existing.id },
        data: fields,
      });
    } else {
      await prisma.itineraryItem.create({
        data: {
          ...fields,
          tripId,
          order: 1,
        },
      });
    }
  }

  // ==========================================
  // 10. POSTS - EXACTLY 5
  // ==========================================

  const postData = [
    {
      author: MAIN_EMAIL,
      content:
        'Just discovered the beautiful coast of Essaouira! 🌊',
      trip: 'Essaouira Coastal Adventure',
    },
    {
      author: 'youssef@example.com',
      content:
        'Marrakech is full of incredible places and amazing culture! 🕌',
      trip: 'Marrakech Cultural Escape',
    },
    {
      author: 'lina@example.com',
      content:
        'The sunset at Legzira Beach was absolutely beautiful! 🌅',
      trip: 'Legzira Beach Weekend',
    },
    {
      author: 'omar@example.com',
      content:
        'Nature is the best place to recharge. The Ouzoud waterfalls are amazing! 🌿',
      trip: 'Ouzoud Nature Discovery',
    },
    {
      author: MAIN_EMAIL,
      content:
        'Dreaming about the golden dunes of Merzouga. 🏜️',
      trip: null,
    },
  ];

  const posts = new Map<string, string>();

  for (const item of postData) {
    const authorId = uid(item.author);
    const tripId = item.trip ? tid(item.trip) : null;

    const existing = await prisma.post.findFirst({
      where: {
        authorId,
        content: item.content,
        tripId,
      },
    });

    const post = existing
      ? existing
      : await prisma.post.create({
          data: {
            authorId,
            content: item.content,
            tripId,
          },
        });

    posts.set(item.content, post.id);
  }

  const pid = (content: string): string => {
    const id = posts.get(content);

    if (!id) {
      throw new Error(`Post not found in seed: ${content}`);
    }

    return id;
  };

  console.log('📝 Created/found 5 posts.');

  // ==========================================
  // 11. POST LIKES - EXACTLY 5
  // ==========================================

  const likeData = [
    { user: 'youssef@example.com', post: 0 },
    { user: 'lina@example.com', post: 0 },
    { user: 'omar@example.com', post: 1 },
    { user: MAIN_EMAIL, post: 2 },
    { user: 'youssef@example.com', post: 3 },
  ];

  for (const item of likeData) {
    await prisma.postLike.upsert({
      where: {
        userId_postId: {
          userId: uid(item.user),
          postId: pid(postData[item.post].content),
        },
      },
      update: {},
      create: {
        userId: uid(item.user),
        postId: pid(postData[item.post].content),
      },
    });
  }

  // ==========================================
  // 12. POST COMMENTS - EXACTLY 5
  // ==========================================

  const commentData = [
    {
      user: 'youssef@example.com',
      post: 0,
      content: 'Amazing place! I would love to visit again.',
    },
    {
      user: 'lina@example.com',
      post: 0,
      content: 'The views are incredible!',
    },
    {
      user: MAIN_EMAIL,
      post: 1,
      content: 'I would love to explore Marrakech too!',
    },
    {
      user: 'omar@example.com',
      post: 2,
      content: 'That sunset looks beautiful!',
    },
    {
      user: 'youssef@example.com',
      post: 3,
      content: 'Adding this destination to my list!',
    },
  ];

  for (const item of commentData) {
    const userId = uid(item.user);
    const postId = pid(postData[item.post].content);

    const existing = await prisma.postComment.findFirst({
      where: {
        userId,
        postId,
        content: item.content,
      },
    });

    if (!existing) {
      await prisma.postComment.create({
        data: {
          userId,
          postId,
          content: item.content,
        },
      });
    }
  }

  // ==========================================
  // 13. CONVERSATIONS - 5
  // 4 DIRECT + 1 GROUP
  // ==========================================

  const directEmails = [
    'youssef@example.com',
    'lina@example.com',
    'omar@example.com',
    'admin@subol.test',
  ];

  const conversations: string[] = [];

  for (const email of directEmails) {
    const otherId = uid(email);
    const directKey = [mainId, otherId].sort().join(':');

    const conversation = await prisma.conversation.upsert({
      where: { directKey },
      update: {
        type: ConversationType.DIRECT,
      },
      create: {
        type: ConversationType.DIRECT,
        directKey,
      },
    });

    conversations.push(conversation.id);

    for (const userId of [mainId, otherId]) {
      await prisma.conversationMember.upsert({
        where: {
          conversationId_userId: {
            conversationId: conversation.id,
            userId,
          },
        },
        update: {},
        create: {
          conversationId: conversation.id,
          userId,
        },
      });
    }
  }

  const group = await prisma.conversation.upsert({
    where: { directKey: 'subol-demo-group' },
    update: {
      name: 'Subol Adventure Team',
      type: ConversationType.GROUP,
    },
    create: {
      type: ConversationType.GROUP,
      name: 'Subol Adventure Team',
      directKey: 'subol-demo-group',
    },
  });

  conversations.push(group.id);

  for (const email of [
    MAIN_EMAIL,
    'youssef@example.com',
    'lina@example.com',
    'omar@example.com',
  ]) {
    await prisma.conversationMember.upsert({
      where: {
        conversationId_userId: {
          conversationId: group.id,
          userId: uid(email),
        },
      },
      update: {},
      create: {
        conversationId: group.id,
        userId: uid(email),
      },
    });
  }

  // ==========================================
  // 14. MESSAGES - EXACTLY 5
  // ==========================================

  const messageData = [
    {
      conversationId: conversations[0],
      sender: 'youssef@example.com',
      content: 'Hey Salma! Are you ready for our next adventure?',
    },
    {
      conversationId: conversations[1],
      sender: 'lina@example.com',
      content: 'Hi Salma! How are you doing?',
    },
    {
      conversationId: conversations[2],
      sender: 'omar@example.com',
      content: 'Do you know any good camping destinations?',
    },
    {
      conversationId: conversations[3],
      sender: 'admin@subol.test',
      content: 'Welcome to Subol!',
    },
    {
      conversationId: group.id,
      sender: MAIN_EMAIL,
      content: 'Welcome everyone to our adventure group!',
    },
  ];

  for (const item of messageData) {
    const existing = await prisma.message.findFirst({
      where: {
        conversationId: item.conversationId,
        senderId: uid(item.sender),
        content: item.content,
      },
    });

    if (!existing) {
      await prisma.message.create({
        data: {
          conversationId: item.conversationId,
          senderId: uid(item.sender),
          content: item.content,
        },
      });
    }
  }

  // ==========================================
  // 15. NOTIFICATIONS - EXACTLY 5
  // ==========================================

  const notificationData = [
    {
      actor: 'youssef@example.com',
      type: NotificationType.FRIEND_ACCEPTED,
      title: 'Friend request accepted',
      message: 'Youssef is now your friend!',
      entityType: 'FRIENDSHIP',
    },
    {
      actor: 'lina@example.com',
      type: NotificationType.FRIEND_REQUEST,
      title: 'New friend request',
      message: 'Lina sent you a friend request.',
      entityType: 'FRIENDSHIP',
    },
    {
      actor: 'omar@example.com',
      type: NotificationType.TRIP_JOIN_REQUEST,
      title: 'New trip join request',
      message: 'Omar wants to join your trip.',
      entityType: 'TRIP',
    },
    {
      actor: 'youssef@example.com',
      type: NotificationType.POST_LIKED,
      title: 'New post like',
      message: 'Youssef liked your post.',
      entityType: 'POST',
    },
    {
      actor: 'lina@example.com',
      type: NotificationType.POST_COMMENTED,
      title: 'New comment',
      message: 'Lina commented on your post.',
      entityType: 'POST',
    },
  ];

  for (let i = 0; i < notificationData.length; i++) {
    const item = notificationData[i];

    const existing = await prisma.notification.findFirst({
      where: {
        userId: mainId,
        actorId: uid(item.actor),
        type: item.type,
        title: item.title,
      },
    });

    if (!existing) {
      await prisma.notification.create({
        data: {
          userId: mainId,
          actorId: uid(item.actor),
          type: item.type,
          title: item.title,
          message: item.message,
          entityType: item.entityType,
          entityId: null,
          isRead: false,
        },
      });
    }
  }

  // ==========================================
  // 16. TRIP CHECKLIST ITEMS - 5
  // ==========================================

  const checklistData = [
    { categoryId: 1, itemId: 'passport' },
    { categoryId: 1, itemId: 'identity-card' },
    { categoryId: 2, itemId: 'clothes' },
    { categoryId: 2, itemId: 'hiking-shoes' },
    { categoryId: 3, itemId: 'water-bottle' },
  ];

  for (const item of checklistData) {
    await prisma.tripChecklistItem.upsert({
      where: {
        userId_tripId_categoryId_itemId: {
          userId: mainId,
          tripId: tid('Essaouira Coastal Adventure'),
          categoryId: item.categoryId,
          itemId: item.itemId,
        },
      },
      update: {},
      create: {
        userId: mainId,
        tripId: tid('Essaouira Coastal Adventure'),
        categoryId: item.categoryId,
        itemId: item.itemId,
        checked: false,
      },
    });
  }

  // ==========================================
  // 17. FINAL COUNTS
  // ==========================================

  const [
    userCount,
    profileCount,
    destinationCount,
    destinationImageCount,
    activityCount,
    destinationActivityCount,
    friendshipCount,
    tripCount,
    participantCount,
    itineraryCount,
    postCount,
    likeCount,
    commentCount,
    conversationCount,
    messageCount,
    notificationCount,
    checklistCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.profile.count(),
    prisma.destination.count(),
    prisma.destinationImage.count(),
    prisma.activity.count(),
    prisma.destinationActivity.count(),
    prisma.friendship.count(),
    prisma.trip.count(),
    prisma.tripParticipant.count(),
    prisma.itineraryItem.count(),
    prisma.post.count(),
    prisma.postLike.count(),
    prisma.postComment.count(),
    prisma.conversation.count(),
    prisma.message.count(),
    prisma.notification.count({ where: { userId: mainId } }),
    prisma.tripChecklistItem.count(),
  ]);

  console.log('\n======================================');
  console.log('       SUBOL SEED COMPLETED 🌿');
  console.log('======================================');

  console.log('\nMAIN ACCOUNT');
  console.log('Email:', MAIN_EMAIL);
  console.log('Password:', PASSWORD);

  console.log('\nADMIN ACCOUNT');
  console.log('Email: admin@subol.test');
  console.log('Password:', PASSWORD);

  console.log('\nDATABASE COUNTS');

  console.table({
    users: userCount,
    profiles: profileCount,
    destinations: destinationCount,
    destinationImages: destinationImageCount,
    activities: activityCount,
    destinationActivities: destinationActivityCount,
    friendships: friendshipCount,
    trips: tripCount,
    tripParticipants: participantCount,
    itineraryItems: itineraryCount,
    posts: postCount,
    likes: likeCount,
    comments: commentCount,
    conversations: conversationCount,
    messages: messageCount,
    notificationsForMainUser: notificationCount,
    checklistItems: checklistCount,
  });

  console.log('\n✅ Seed finished successfully.');
  console.log('ℹ️ Existing unrelated records were not deleted.');
}

main()
  .catch((error) => {
    console.error('\n❌ Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
