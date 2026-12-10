
/**
 * SUBOL - COMPLETE DEVELOPMENT SEED
 *
 * Run from backend:
 * npx tsx prisma/seed.ts
 *
 * Main account:
 * test@example.com
 * Password123!
 *
 * Admin account:
 * admin@subol.test
 * Password123!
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

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
});

const MAIN_EMAIL = 'test@example.com';
const PASSWORD = 'Password123!';

const days = (value: number) => {
  const date = new Date();
  date.setDate(date.getDate() + value);
  return date;
};

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is missing');
  }

  console.log('\n🌿 Starting Subol complete seed...\n');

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

  const moderatorRole = await prisma.role.upsert({
    where: { name: 'MODERATOR' },
    update: {},
    create: {
      name: 'MODERATOR',
      description: 'Subol moderator',
    },
  });
  // ==========================================
  // 2. USERS AND PROFILES
  // ==========================================

  const firstNames = [
    'Salma', 'Youssef', 'Lina', 'Omar', 'Fatima', 'Sara', 'Mehdi', 'Ines',
    'Amine', 'Kenza', 'Hamza', 'Zineb', 'Ayoub', 'Meryem', 'Tarik', 'Nadia',
    'Rachid', 'Hajar', 'Soufiane', 'Chaimae', 'Karim', 'Imane', 'Walid', 'Ghita',
    'Anas', 'Rania', 'Othmane', 'Siham', 'Badr', 'Nour', 'Ilyas', 'Khadija'
  ];

  const lastNames = [
    'Amrani', 'Alaoui', 'Bennani', 'Idrissi', 'Zahra', 'Karimi', 'Tazi', 'Fassi',
    'Berrada', 'Mansouri', 'Chraibi', 'Benjelloun', 'El Ouazzani', 'Tahiri', 'Kabbaj',
    'Bennis', 'Lahlou', 'Sefrioui', 'Filali', 'Chakir', 'Naciri', 'Rami', 'Benslimane'
  ];

  const cities = [
    'Agadir, Morocco', 'Marrakech, Morocco', 'Casablanca, Morocco',
    'Rabat, Morocco', 'Tangier, Morocco', 'Fes, Morocco',
    'Chefchaouen, Morocco', 'Essaouira, Morocco', 'Ouarzazate, Morocco',
    'Ifrane, Morocco', 'Khouribga, Morocco', 'Meknes, Morocco', 'Oujda, Morocco'
  ];

  const bios = [
    'Adventure lover 🌿 Hiking, camping and discovering Morocco.',
    'Mountain explorer and professional adventurer.',
    'Nature, photography and weekend trips.',
    'I love discovering new places.',
    'Camping enthusiast and desert stargazer.',
    'Travel, adventure and photography.',
    'Atlas Mountains trekker 🏔️ Always ready for the next trail.',
    'Surfing the Atlantic coast and exploring hidden gems.'
  ];

  const userAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
    'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400'
  ];

  const baseAccounts = [
    {
      email: 'test@example.com',
      firstName: 'Salma',
      lastName: 'Amrani',
      userName: 'salma_test',
      location: 'Agadir, Morocco',
      bio: 'Adventure lover 🌿 Hiking, camping and discovering Morocco.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
      roleId: userRole.id,
    },
    {
      email: 'youssef@example.com',
      firstName: 'Youssef',
      lastName: 'Alaoui',
      userName: 'alaou',
      location: 'Marrakech, Morocco',
      bio: 'Mountain explorer and professional adventurer.',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
      roleId: userRole.id,
    },
    {
      email: 'lina@example.com',
      firstName: 'Lina',
      lastName: 'Bennani',
      userName: 'lina_test',
      location: 'Casablanca, Morocco',
      bio: 'Nature, photography and weekend trips.',
      avatarUrl: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400',
      roleId: userRole.id,
    },
    {
      email: 'omar@example.com',
      firstName: 'Omar',
      lastName: 'Idrissi',
      userName: 'omar_test',
      location: 'Rabat, Morocco',
      bio: 'I love discovering new places.',
      avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400',
      roleId: userRole.id,
    },
    {
      email: 'fatima.test@example.com',
      firstName: 'Fatima',
      lastName: 'Zahra',
      userName: 'fatima_test',
      location: 'Tangier, Morocco',
      bio: 'Camping enthusiast.',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
      roleId: userRole.id,
    },
    {
      email: 'sara.test@example.com',
      firstName: 'Sara',
      lastName: 'Karimi',
      userName: 'sara_test',
      location: 'Fes, Morocco',
      bio: 'Travel, adventure and photography.',
      avatarUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400',
      roleId: userRole.id,
    },
  ];

  // Generate 993 regular users to reach 1,000 total accounts (1 admin + 999 regular users)
  const generatedUsers = Array.from({ length: 1000 - baseAccounts.length }, (_, i) => {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
    const index = i + 1;

    return {
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase().replace(/\s+/g, '')}${index}@example.com`,
      firstName,
      lastName,
      userName: `${firstName.toLowerCase()}_${index}`,
      location: cities[i % cities.length],
      bio: bios[i % bios.length],
      avatarUrl: userAvatars[i % userAvatars.length],
      roleId: userRole.id, // Always regular USER role (only 1 admin exists)
    };
  });

  const accounts = [...baseAccounts, ...generatedUsers];

  // 1. Bulk insert all 1,000 users in a single query
  await prisma.user.createMany({
    data: accounts.map((account) => ({
      email: account.email,
      passwordHash,
      roleId: account.roleId,
      isActive: true,
    })),
    skipDuplicates: true,
  });

  // 2. Fetch all user IDs in one query to populate the Map and link Profiles
  const dbUsers = await prisma.user.findMany({
    where: {
      email: { in: accounts.map((a) => a.email) },
    },
    select: { id: true, email: true },
  });

  const users = new Map<string, string>();
  for (const u of dbUsers) {
    users.set(u.email, u.id);
  }

  // 3. Bulk insert all 1,000 profiles in a single query
  await prisma.profile.createMany({
    data: accounts.map((account) => {
      const userId = users.get(account.email);
      if (!userId) throw new Error(`Missing user ID for ${account.email}`);
      return {
        userId,
        firstName: account.firstName,
        lastName: account.lastName,
        userName: account.userName,
        location: account.location,
        bio: account.bio,
        avatarUrl: account.avatarUrl,
      };
    }),
    skipDuplicates: true,
  });

  console.log(`👤 Seeded ${accounts.length} users and profiles (1 admin, ${accounts.length - 1} users).`);

  const uid = (email: string) => {
    const value = users.get(email);
    if (!value) throw new Error(`Unknown user: ${email}`);
    return value;
  };

  const mainId = uid(MAIN_EMAIL);

  // ==========================================
  // 3. DESTINATIONS + IMAGES
  // ==========================================

  const destinationData = [

    {
      name: 'Essaouira',
      region: 'Marrakech-Safi',
      location: 'Essaouira, Morocco',
      category: 'Coastal Escape',
      description: 'Discover the charming coastal city, historic medina and beautiful Atlantic beaches.',
      image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1200',
    },
    {
      name: 'Marrakech',
      region: 'Marrakech-Safi',
      location: 'Marrakech, Morocco',
      category: 'Cultural Escape',
      description: 'Explore traditional markets, historic palaces and the vibrant atmosphere of Marrakech.',
      image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1200',
    },
    {
      name: 'Legzira',
      region: 'Souss-Massa',
      location: 'Sidi Ifni, Morocco',
      category: 'Beach Escape',
      description: 'Visit the spectacular red rock arches and enjoy the Atlantic coastline.',
      image: 'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=1200',
    },
    {
      name: 'Ouzoud Waterfalls',
      region: 'Beni Mellal-Khenifra',
      location: 'Azilal, Morocco',
      category: 'Nature Escape',
      description: 'Discover impressive waterfalls surrounded by green landscapes.',
      image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200',
    },
    {
      name: 'Merzouga',
      region: 'Draa-Tafilalet',
      location: 'Merzouga, Morocco',
      category: 'Desert Adventure',
      description: 'Experience the Sahara, golden dunes and unforgettable desert sunsets.',
      image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
    },
    {
      name: 'Paradise Valley',
      region: 'Souss-Massa',
      location: 'Agadir, Morocco',
      category: 'Nature Escape',
      description: 'Explore natural pools, palm trees and beautiful mountain scenery.',
      image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200',
    },
    {
      name: 'Dades Gorges',
      region: 'Draa-Tafilalet',
      location: 'Boumalne Dades, Morocco',
      category: 'Mountain Adventure',
      description: 'Discover dramatic rock formations and winding mountain roads.',
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
    },
    {
      name: 'Rif Mountains',
      region: 'Tanger-Tetouan-Al Hoceima',
      location: 'Rif Mountains, Morocco',
      category: 'Mountain Adventure',
      description: 'Enjoy mountain trails, forests and beautiful panoramic views.',
      image: 'https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=1200',
    },
    {
      name: 'Agafay Desert',
      region: 'Marrakech-Safi',
      location: 'Agafay, Morocco',
      category: 'Desert Escape',
      description: 'Enjoy desert camping, open landscapes and peaceful evenings.',
      image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
    },
    {
      name: 'Ait Ben Haddou',
      region: 'Draa-Tafilalet',
      location: 'Ouarzazate, Morocco',
      category: 'Cultural Escape',
      description: 'Explore the famous fortified village and its traditional architecture.',
      image: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1200',
    },
    {
      name: 'Al Hoceima',
      region: 'Tanger-Tetouan-Al Hoceima',
      location: 'Al Hoceima, Morocco',

      category: 'Beach Escape',
      description: 'Discover beautiful Mediterranean beaches and coastal landscapes.',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
    },
    {
      name: 'Moulay Idriss',
      region: 'Fes-Meknes',
      location: 'Moulay Idriss Zerhoun, Morocco',
      category: 'Cultural Escape',
      description: 'Discover a historic Moroccan town surrounded by beautiful hills.',
      image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1200',
    },
    {
      name: 'Sidi Ifni',
      region: 'Guelmim-Oued Noun',
      location: 'Sidi Ifni, Morocco',
      category: 'Coastal Escape',
      description: 'Enjoy quiet beaches, coastal cliffs and a charming seaside atmosphere.',
      image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1200',
    },
    {
      name: 'Tafraoute',
      region: 'Souss-Massa',
      location: 'Tafraoute, Morocco',
      category: 'Mountain Adventure',
      description: 'Explore the Anti-Atlas mountains and their remarkable painted rocks.',
      image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200',
    },
    {
      name: 'Volubilis',
      region: 'Fes-Meknes',
      location: 'Volubilis, Morocco',
      category: 'Cultural Escape',
      description: 'Visit the ancient Roman ruins and discover Morocco’s rich history.',
      image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1200',
    },
    {
      name: 'Oukaïmeden',
      region: 'Marrakech-Safi',
      location: 'Oukaïmeden, Morocco',
      category: 'Mountain Adventure',
      description: 'Discover mountain scenery, winter sports and high-altitude trails.',
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
    },
    {
      name: 'Tangier',
      region: 'Tanger-Tetouan-Al Hoceima',
      location: 'Tangier, Morocco',
      category: 'Coastal Escape',
      description: 'Explore the Mediterranean coastline, historic medina and lively port city.',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
    },
    {
      name: 'Zagora',
      region: 'Draa-Tafilalet',
      location: 'Zagora, Morocco',
      category: 'Desert Adventure',
      description: 'Discover desert landscapes, palm groves and traditional villages.',
      image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
    },
    {
      name: 'Beni Mellal',
      region: 'Beni Mellal-Khenifra',
      location: 'Beni Mellal, Morocco',
      category: 'Nature Escape',
      description: 'Explore mountain scenery, natural springs and nearby outdoor adventures.',
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
    },
    {
      name: 'Oualidia',
      region: 'Casablanca-Settat',
      location: 'Oualidia, Morocco',
      category: 'Coastal Escape',
      description: 'Enjoy the peaceful lagoon, coastal views and relaxing beach activities.',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
    },
    {
      name: "M'Goun",
      region: 'Beni Mellal-Khenifra',
      location: 'M’Goun Massif, Morocco',
      category: 'Mountain Adventure',
      description: 'Challenge yourself with spectacular trekking routes in the M’Goun massif.',
      image: 'https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=1200',
    },
    {
      name: 'Atlas Mountains',
      region: 'High Atlas',
      location: 'High Atlas, Morocco',
      category: 'Mountain Adventure',
      description: 'Discover breathtaking mountains and hiking trails.',
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
    },
    {
      name: 'Sahara Desert',
      region: 'Draa-Tafilalet',
      location: 'Merzouga, Morocco',
      category: 'Desert Escape',
      description: 'Explore golden dunes and unforgettable desert nights.',
      image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
    },
    {
      name: 'Akchour',
      region: 'Tanger-Tetouan-Al Hoceima',
      location: 'Chefchaouen, Morocco',
      category: 'Nature Escape',
      description: 'Discover waterfalls, rivers and green valleys.',
      image: 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=1200',
    },
    {
      name: 'Ifrane',
      region: 'Fes-Meknes',
      location: 'Ifrane, Morocco',
      category: 'Forest Escape',
      description: 'Enjoy forests, lakes and peaceful camping.',
      image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200',
    },
    {
      name: 'Ourika Valley',
      region: 'Marrakech-Safi',
      location: 'Ourika, Morocco',
      category: 'Nature Escape',
      description: 'Explore beautiful valleys and mountain landscapes.',
      image: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1200',
    },
    {
      name: 'Toubkal',
      region: 'Marrakech-Safi',
      location: 'High Atlas, Morocco',
      category: 'Mountain Adventure',
      description: 'A challenging mountain trekking destination.',
      image: 'https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=1200',
    },
    {
      name: 'Chefchaouen',
      region: 'Tanger-Tetouan-Al Hoceima',
      location: 'Chefchaouen, Morocco',
      category: 'Mountain Escape',
      description: 'Discover the blue city and nearby trails.',
      image: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=1200',
    },
    {
      name: 'Dades Valley',
      region: 'Draa-Tafilalet',
      location: 'Dades Valley, Morocco',
      category: 'Mountain Adventure',
      description: 'Explore dramatic landscapes and mountain roads.',
      image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200',
    },
    {
      name: 'Agadir Beach',
      region: 'Souss-Massa',
      location: 'Agadir, Morocco',
      category: 'Beach Escape',
      description: 'Enjoy the ocean, beach camping and outdoor activities.',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
    },
    {
      name: 'Erg Chebbi',
      region: 'Draa-Tafilalet',
      location: 'Merzouga, Morocco',
      category: 'Desert Adventure',
      description: 'Experience camel rides and golden sand dunes.',
      image: 'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?w=1200',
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

    console.log('📍 Destination:', data.name);
  }

  const did = (name: string) => {
    const value = destinations.get(name);
    if (!value) throw new Error(`Unknown destination: ${name}`);
    return value;
  };

  // ==========================================
  // 4. ACTIVITIES
  // ==========================================

  const activityData = [
    {
      name: 'Hiking',
      description: 'Explore mountain trails.',
      difficulty: 'INTERMEDIATE' as const,
    },
    {
      name: 'Camping',
      description: 'Spend a night in nature.',
      difficulty: 'BEGINNER' as const,
    },
    {
      name: 'Photography',
      description: 'Capture beautiful landscapes.',
      difficulty: 'BEGINNER' as const,
    },
    {
      name: 'Swimming',
      description: 'Enjoy rivers and waterfalls.',
      difficulty: 'BEGINNER' as const,
    },
    {
      name: 'Climbing',
      description: 'Challenge yourself on mountain routes.',
      difficulty: 'EXPERT' as const,
    },
    {
      name: 'Camel Riding',
      description: 'Explore the desert on camelback.',
      difficulty: 'BEGINNER' as const,
    },
  ];

  const activities = new Map<string, string>();

  for (const data of activityData) {
    let activity = await prisma.activity.findFirst({
      where: { name: data.name },
    });

    if (activity) {
      activity = await prisma.activity.update({
        where: { id: activity.id },
        data,
      });
    } else {
      activity = await prisma.activity.create({ data });
    }

    activities.set(data.name, activity.id);
  }

  const aid = (name: string) => {
    const value = activities.get(name);
    if (!value) throw new Error(`Unknown activity: ${name}`);
    return value;
  };

  // Link activities to destinations.

  const activityLinks = [
    ['Atlas Mountains', 'Hiking'],
    ['Atlas Mountains', 'Camping'],
    ['Atlas Mountains', 'Photography'],
    ['Akchour', 'Hiking'],
    ['Akchour', 'Swimming'],
    ['Akchour', 'Photography'],
    ['Sahara Desert', 'Camping'],
    ['Sahara Desert', 'Camel Riding'],
    ['Sahara Desert', 'Photography'],
    ['Toubkal', 'Hiking'],
    ['Toubkal', 'Climbing'],
    ['Ifrane', 'Camping'],
    ['Ifrane', 'Photography'],
    ['Ourika Valley', 'Hiking'],
    ['Ourika Valley', 'Swimming'],
    ['Erg Chebbi', 'Camel Riding'],
  ];

  for (const [destination, activity] of activityLinks) {
    await prisma.destinationActivity.upsert({
      where: {
        destinationId_activityId: {
          destinationId: did(destination),
          activityId: aid(activity),
        },
      },
      update: {},
      create: {
        destinationId: did(destination),
        activityId: aid(activity),
      },
    });
  }

  // ==========================================
  // 5. FRIENDSHIPS
  // ==========================================

  const friendships = [
    ['test@example.com', 'youssef@example.com', 'ACCEPTED'],
    ['lina@example.com', 'test@example.com', 'ACCEPTED'],
    ['test@example.com', 'omar@example.com', 'ACCEPTED'],
    ['fatima.test@example.com', 'test@example.com', 'PENDING'],
    ['test@example.com', 'sara.test@example.com', 'PENDING'],
  ] as const;

  for (const [sender, receiver, status] of friendships) {
    await prisma.friendship.upsert({
      where: {
        senderId_receiverId: {
          senderId: uid(sender),
          receiverId: uid(receiver),
        },
      },
      update: { status },
      create: {
        senderId: uid(sender),
        receiverId: uid(receiver),
        status,
      },
    });
  }

    // ==========================================
  // 6. EXTRA FRIENDS (to test friends list pagination)
  // ==========================================

  for (let i = 1; i <= 50; i++) {
    const email = `friend${i}@example.com`;

    const friend = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        passwordHash,
        roleId: userRole.id,
        isActive: true,
      },
    });

    await prisma.profile.upsert({
      where: { userId: friend.id },
      update: {},
      create: {
        userId: friend.id,
        firstName: 'Friend',
        lastName: `${i}`,
        userName: `friend_${i}`,
      },
    });

    await prisma.friendship.upsert({
      where: {
        senderId_receiverId: { senderId: mainId, receiverId: friend.id },
      },
      update: { status: 'ACCEPTED' },
      create: {
        senderId: mainId,
        receiverId: friend.id,
        status: 'ACCEPTED',
      },
    });
  }

  console.log('🤝 Added 50 extra friends to', MAIN_EMAIL);


  // ==========================================
  // 7. TRIPS
  // ==========================================




const tripData = [
  {
    title: 'Weekend in Akchour',
    creator: MAIN_EMAIL,
    destination: 'Akchour',
    start: 10,
    end: 12,
    status: 'PLANNED' as const,
    difficulty: 'INTERMEDIATE' as const,
    image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200',
  },
  {
    title: 'Sahara Desert Adventure',
    creator: MAIN_EMAIL,
    destination: 'Sahara Desert',
    start: 20,
    end: 23,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
  },
  {
    title: 'Atlas Mountain Memories',
    creator: MAIN_EMAIL,
    destination: 'Atlas Mountains',
    start: -15,
    end: -12,
    status: 'COMPLETED' as const,
    difficulty: 'EXPERT' as const,
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
  },
  {
    title: 'Ourika Valley Discovery',
    creator: 'youssef@example.com',
    destination: 'Ourika Valley',
    start: 15,
    end: 17,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1200',
  },
  {
    title: 'Ifrane Forest Camping',
    creator: MAIN_EMAIL,
    destination: 'Ifrane',
    start: -5,
    end: -3,
    status: 'COMPLETED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200',
  },
  {
    title: 'Toubkal Challenge',
    creator: 'omar@example.com',
    destination: 'Toubkal',
    start: 30,
    end: 33,
    status: 'IN_PROGRESS' as const,
    difficulty: 'EXPERT' as const,
    image: 'https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=1200',
  },
  {
    title: 'Beach Weekend',
    creator: MAIN_EMAIL,
    destination: 'Agadir Beach',
    start: 40,
    end: 42,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
  },
  {
    title: 'Chefchaouen Blue City Escape',
    creator: 'youssef@example.com',
    destination: 'Chefchaouen',
    start: 5,
    end: 8,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1200',
  },
  {
    title: 'Essaouira Coastal Adventure',
    creator: 'omar@example.com',
    destination: 'Essaouira',
    start: 25,
    end: 28,
    status: 'PLANNED' as const,
    difficulty: 'INTERMEDIATE' as const,
    image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1200',
  },
  {
    title: 'Marrakech Medina Exploration',
    creator: MAIN_EMAIL,
    destination: 'Marrakech',
    start: -20,
    end: -18,
    status: 'COMPLETED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1200',
  },
  {
    title: 'Legzira Beach Expedition',
    creator: 'lina@example.com',
    destination: 'Legzira',
    start: 35,
    end: 38,
    status: 'PLANNED' as const,
    difficulty: 'INTERMEDIATE' as const,
    image: 'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=1200',
  },
  {
    title: 'Ouzoud Waterfalls Trip',
    creator: 'fatima.test@example.com',
    destination: 'Ouzoud Waterfalls',
    start: 12,
    end: 14,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200',
  },
  {
    title: 'Merzouga Dune Camping',
    creator: 'sara.test@example.com',
    destination: 'Merzouga',
    start: -10,
    end: -7,
    status: 'COMPLETED' as const,
    difficulty: 'INTERMEDIATE' as const,
    image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
  },
  {
    title: 'Paradise Valley Hike',
    creator: MAIN_EMAIL,
    destination: 'Paradise Valley',
    start: 45,
    end: 47,
    status: 'PLANNED' as const,
    difficulty: 'INTERMEDIATE' as const,
    image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200',
  },
  {
    title: 'Dades Gorges Road Trip',
    creator: 'youssef@example.com',
    destination: 'Dades Gorges',
    start: 50,
    end: 53,
    status: 'PLANNED' as const,
    difficulty: 'INTERMEDIATE' as const,
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
  },
  {
    title: 'Rif Mountains Trek',
    creator: 'omar@example.com',
    destination: 'Rif Mountains',
    start: -30,
    end: -27,
    status: 'COMPLETED' as const,
    difficulty: 'EXPERT' as const,
    image: 'https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=1200',
  },
  {
    title: 'Agafay Desert Glamping',
    creator: 'lina@example.com',
    destination: 'Agafay Desert',
    start: 60,
    end: 62,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
  },
  {
    title: 'Ait Ben Haddou Heritage Tour',
    creator: MAIN_EMAIL,
    destination: 'Ait Ben Haddou',
    start: 65,
    end: 67,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=1200',
  },
  {
    title: 'Al Hoceima Beach Retreat',
    creator: 'fatima.test@example.com',
    destination: 'Al Hoceima',
    start: -8,
    end: -5,
    status: 'COMPLETED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
  },
  {
    title: 'Moulay Idriss Cultural Journey',
    creator: 'sara.test@example.com',
    destination: 'Moulay Idriss',
    start: 70,
    end: 72,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1200',
  },
  {
    title: 'Akchour Waterfall Hiking',
    creator: 'youssef@example.com',
    destination: 'Akchour',
    start: 75,
    end: 77,
    status: 'PLANNED' as const,
    difficulty: 'EXPERT' as const,
    image: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200',
  },
  {
    title: 'Sidi Ifni Ocean Escape',
    creator: 'omar@example.com',
    destination: 'Sidi Ifni',
    start: -40,
    end: -37,
    status: 'COMPLETED' as const,
    difficulty: 'INTERMEDIATE' as const,
    image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1200',
  },
  {
    title: 'Tafraoute Painted Rocks',
    creator: MAIN_EMAIL,
    destination: 'Tafraoute',
    start: 80,
    end: 82,
    status: 'PLANNED' as const,
    difficulty: 'INTERMEDIATE' as const,
    image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200',
  },
  {
    title: 'Volubilis Ancient Ruins',
    creator: 'lina@example.com',
    destination: 'Volubilis',
    start: 85,
    end: 87,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1200',
  },
  {
    title: 'Oukaïmeden Snow Adventure',
    creator: 'fatima.test@example.com',
    destination: 'Oukaïmeden',
    start: -50,
    end: -47,
    status: 'COMPLETED' as const,
    difficulty: 'EXPERT' as const,
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
  },
  {
    title: 'Tangier Mediterranean Weekend',
    creator: 'sara.test@example.com',
    destination: 'Tangier',
    start: 90,
    end: 92,
    status: 'PLANNED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
  },
  {
    title: 'Zagora Desert Expedition',
    creator: 'youssef@example.com',
    destination: 'Zagora',
    start: 95,
    end: 98,
    status: 'PLANNED' as const,
    difficulty: 'EXPERT' as const,
    image: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200',
  },
  {
    title: 'Beni Mellal Mountain Escape',
    creator: MAIN_EMAIL,
    destination: 'Beni Mellal',
    start: 100,
    end: 102,
    status: 'PLANNED' as const,
    difficulty: 'INTERMEDIATE' as const,
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200',
  },
  {
    title: 'Oualidia Lagoon Discovery',
    creator: 'omar@example.com',
    destination: 'Oualidia',
    start: -60,
    end: -58,
    status: 'COMPLETED' as const,
    difficulty: 'BEGINNER' as const,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
  },
  {
    title: 'M\'Goun Summit Expedition',
    creator: 'lina@example.com',
    destination: 'M\'Goun',
    start: 110,
    end: 113,
    status: 'PLANNED' as const,
    difficulty: 'EXPERT' as const,
    image: 'https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=1200',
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
      description: `Join us for an unforgettable adventure: ${data.title}. Discover Morocco with the Subol community!`,
      startDate: days(data.start),
      endDate: days(data.end),
      status: data.status,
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
    console.log('🏕️ Trip:', data.title);
  }

  const tid = (name: string) => {
    const value = trips.get(name);
    if (!value) throw new Error(`Unknown trip: ${name}`);
    return value;
  };

  // ==========================================
  // 8. TRIP PARTICIPANTS
  // ==========================================

  const participants = [
    ['youssef@example.com', 'Weekend in Akchour', 'ACCEPTED'],
    ['lina@example.com', 'Weekend in Akchour', 'ACCEPTED'],
    ['omar@example.com', 'Weekend in Akchour', 'PENDING'],

     ['test@example.com', 'Ourika Valley Discovery', 'ACCEPTED'],
    ['lina@example.com', 'Ourika Valley Discovery', 'ACCEPTED'],
    ['fatima.test@example.com', 'Weekend in Akchour', 'REJECTED'],

    ['youssef@example.com', 'Sahara Desert Adventure', 'ACCEPTED'],
    ['omar@example.com', 'Sahara Desert Adventure', 'PENDING'],

    ['fatima.test@example.com', 'Chefchaouen Blue City Escape', 'ACCEPTED'],
    ['test@example.com', 'Chefchaouen Blue City Escape', 'ACCEPTED'],
    ['lina@example.com', 'Chefchaouen Blue City Escape', 'PENDING'],
  ] as const;

  for (const [email, trip, status] of participants) {
    await prisma.tripParticipant.upsert({
      where: {
        userId_tripId: {
          userId: uid(email),
          tripId: tid(trip),
        },
      },
      update: { status },
      create: {
        userId: uid(email),
        tripId: tid(trip),
        status,
      },
    });
  }

  // ==========================================
// 8b. TRIP GROUP CHATS
// ==========================================

for (const data of tripData) {
  const tripId = tid(data.title);

  // group dyal trip (ila deja kayn, ma tcreéhch jdid)
  const group = await prisma.conversation.upsert({
    where: { tripId },
    update: { name: data.title, iconUrl: data.image },
    create: { type: 'GROUP', tripId, name: data.title, iconUrl: data.image },
  });

  // members: creator + participants ACCEPTED
  const acceptedIds = participants
    .filter(([, trip, status]) => trip === data.title && status === 'ACCEPTED')
    .map(([email]) => uid(email));

  await prisma.conversationMember.createMany({
    data: [uid(data.creator), ...acceptedIds].map((userId) => ({
      conversationId: group.id,
      userId,
    })),
    skipDuplicates: true,
  });
}

  // ==========================================
  // 9. ITINERARY
  // ==========================================

  const itinerary = [
    {
      trip: 'Weekend in Akchour',
      order: 1,
      title: 'Morning hiking',
      description: 'Start the day exploring the mountain trails.',
      destination: 'Akchour',
      activity: 'Hiking',
      start: 10,
      end: 10,
    },
    {
      trip: 'Weekend in Akchour',
      order: 2,
      title: 'Waterfall discovery',
      description: 'Discover the beautiful waterfalls.',
      destination: 'Akchour',
      activity: 'Photography',
      start: 11,
      end: 11,
    },
    {
      trip: 'Sahara Desert Adventure',
      order: 1,
      title: 'Desert exploration',
      description: 'Discover the golden dunes.',
      destination: 'Sahara Desert',
      activity: 'Camel Riding',
      start: 20,
      end: 20,
    },
    {
      trip: 'Sahara Desert Adventure',
      order: 2,
      title: 'Night camping',
      description: 'Enjoy a night under the stars.',
      destination: 'Sahara Desert',
      activity: 'Camping',
      start: 21,
      end: 21,
    },
  ];

  for (const item of itinerary) {
    const tripId = tid(item.trip);

    const existing = await prisma.itineraryItem.findFirst({
      where: {
        tripId,
        order: item.order,
      },
    });

    const fields = {
      title: item.title,
      description: item.description,
      startAt: days(item.start),
      endAt: days(item.end),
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
          order: item.order,
        },
      });
    }
  }

  // ==========================================
  // 13. POSTS
  // ==========================================

  const postData = [
    {
      email: MAIN_EMAIL,
      content: 'Just came back from an amazing adventure in the Atlas Mountains! 🏔️',
      trip: 'Atlas Mountain Memories',
    },
    {
      email: 'youssef@example.com',
      content: 'Who wants to join me for our next mountain adventure?',
      trip: 'Ourika Valley Discovery',
    },
    {
      email: 'lina@example.com',
      content: 'The Sahara sunset was absolutely magical! 🌅',
      trip: 'Sahara Desert Adventure',
    },
    {
      email: MAIN_EMAIL,
      content: 'Planning my next camping weekend. Any recommendations?',
      trip: null,
    },
    {
      email: 'fatima.test@example.com',
      content: 'Nature is the best place to recharge. 🌿',
      trip: null,
    },
  ];

  const posts = new Map<string, string>();

for (const item of postData) {
  const existing = await prisma.post.findFirst({
    where: {
      authorId: uid(item.email),
      content: item.content,
    },
  });

  const post = existing
    ? existing
    : await prisma.post.create({
        data: {
          authorId: uid(item.email),
          content: item.content,
          tripId: item.trip ? tid(item.trip) : null,
        },
      });

  posts.set(item.content, post.id);
}

const pid = (content: string) => {
  const value = posts.get(content);

  if (!value) {
    throw new Error(`Unknown post: ${content}`);
  }

  return value;
};


// ==========================================
// 13b. 70 TEST POSTS FOR FEED PAGINATION
// ==========================================

const testPostAuthors = [
  MAIN_EMAIL,
  'youssef@example.com',
  'lina@example.com',
  'omar@example.com',
  'fatima.test@example.com',
  'sara.test@example.com',
];

const testPostIds: {
  id: string;
  authorEmail: string;
}[] = [];

for (let i = 1; i <= 70; i++) {
  const authorEmail =
    testPostAuthors[(i - 1) % testPostAuthors.length];

  const content = `Subol pagination test post #${i} 🌿`;

  let post = await prisma.post.findFirst({
    where: {
      authorId: uid(authorEmail),
      content,
      tripId: null,
    },
  });

  if (!post) {
    post = await prisma.post.create({
      data: {
        authorId: uid(authorEmail),
        content,
        tripId: null,
      },
    });
  }

  testPostIds.push({
    id: post.id,
    authorEmail,
  });
}

console.log('📝 Created/found 70 pagination test posts.');


  // ==========================================
  // 14. POST LIKES
  // ==========================================

  const likes = [
    ['youssef@example.com', postData[0].content],
    ['lina@example.com', postData[0].content],
    ['omar@example.com', postData[0].content],
    ['test@example.com', postData[1].content],
    ['fatima.test@example.com', postData[1].content],
    ['sara.test@example.com', postData[2].content],
  ];

  for (const [email, content] of likes) {
    await prisma.postLike.upsert({
      where: {
        userId_postId: {
          userId: uid(email),
          postId: pid(content),
        },
      },
      update: {},
      create: {
        userId: uid(email),
        postId: pid(content),
      },
    });
  }


// ==========================================
// 14b. 50 TEST LIKES
// ==========================================

let createdLikes = 0;

for (let i = 0; i < 50; i++) {
  const post = testPostIds[i];

  // Choose a user different from the post author.
  const possibleLikers = testPostAuthors.filter(
    (email) => email !== post.authorEmail
  );

  const likerEmail =
    possibleLikers[i % possibleLikers.length];

  await prisma.postLike.upsert({
    where: {
      userId_postId: {
        userId: uid(likerEmail),
        postId: post.id,
      },
    },
    update: {},
    create: {
      userId: uid(likerEmail),
      postId: post.id,
    },
  });

  createdLikes++;
}

console.log(`❤️ Created/found ${createdLikes} test likes.`);

  // ==========================================
  // 15. POST COMMENTS
  // ==========================================

  const comments = [
    {
      email: 'youssef@example.com',
      post: postData[0].content,
      content: 'Amazing place!t again.',
    },
     {
      email: 'youssef@example.com',
      post: postData[0].content,
      content: 'Amazing place! I would love to visit again.',
    },
    {
      email: 'lina@example.com',
      post: postData[0].content,
      content: 'The views are incredible!',
    },
     {
      email: 'youssef@example.com',
      post: postData[0].content,
      content: 'Amazing place!.',
    },
     {
      email: 'youssef@example.com',
      post: postData[0].content,
      content: 'Amazing place! I would love to visit again.',
    },
    {
      email: MAIN_EMAIL,
      post: postData[1].content,
      content: 'Count me in!',
    },
    {
      email: 'omar@example.com',
      post: postData[1].content,
      content: 'Let us plan something soon.',
    },
     {
      email: 'youssef@example.com',
      post: postData[0].content,
      content: 'Amazing place! I would love to visit again.',
    },
     {
      email: 'omar@example.com',
      post: postData[1].content,
      content: 'Let us plan something soon.',
    },
  ];

  for (const item of comments) {
    const existing = await prisma.postComment.findFirst({
      where: {
        userId: uid(item.email),
        postId: pid(item.post),
        content: item.content,
      },
    });

    if (!existing) {
      await prisma.postComment.create({
        data: {
          userId: uid(item.email),
          postId: pid(item.post),
          content: item.content,
        },
      });
    }
  }



// ==========================================
// 15b. 50 TEST COMMENTS
// ==========================================

const testComments = [
  'This place looks amazing! 🌿',
  'I would love to visit this destination!',
  'Adding this to my travel bucket list.',
  'The views must be incredible!',
  'Who wants to join the next adventure?',
  'Morocco has so many beautiful places.',
  'This looks like an unforgettable experience!',
  'I definitely recommend this destination.',
  'What an amazing adventure!',
  'I hope to visit here soon.',
];

let createdComments = 0;

for (let i = 0; i < 50; i++) {
  const post = testPostIds[i];

  // Choose a commenter different from the post author.
  const possibleCommenters = testPostAuthors.filter(
    (email) => email !== post.authorEmail
  );

  const commenterEmail =
    possibleCommenters[i % possibleCommenters.length];

  const content =
    `${testComments[i % testComments.length]} (Test ${i + 1})`;

  const existing = await prisma.postComment.findFirst({
    where: {
      userId: uid(commenterEmail),
      postId: post.id,
      content,
    },
  });

  if (!existing) {
    await prisma.postComment.create({
      data: {
        userId: uid(commenterEmail),
        postId: post.id,
        content,
      },
    });
  }

  createdComments++;
}

console.log(`💬 Created/found ${createdComments} test comments.`);

  // ==============================
// COMMENTS SEED
// ==============================

// const commentUsers = [
//   'youssef@example.com',
//   'lina@example.com',
//   'omar@example.com',
//   MAIN_EMAIL,
// ];

// const commentMessages = [
//   'Amazing place! I would love to visit again.',
//   'The views are incredible!',
//   'This destination looks beautiful.',
//   'Count me in for the next adventure!',
//   'I would definitely recommend this place.',
//   'Adding this to my travel bucket list.',
//   'The landscape looks absolutely stunning.',
//   'What an unforgettable experience!',
//   'I hope I can visit someday.',
//   'This looks like the perfect weekend trip.',
// ];

// const targetPostId = pid(postData[0].content);

// // Create 25 comments on the SAME post.
// for (let i = 0; i < 25; i++) {
//   const email = commentUsers[i % commentUsers.length];
//   const message = commentMessages[i % commentMessages.length];

//   // Unique content prevents the seed from skipping comments
//   // that have the same user, post and message.
//   const content = `${message} (Test comment ${i + 1})`;

//   const existing = await prisma.postComment.findFirst({
//     where: {
//       userId: uid(email),
//       postId: targetPostId,
//       content,
//     },
//   });

//   if (!existing) {
//     await prisma.postComment.create({
//       data: {
//         userId: uid(email),
//         postId: targetPostId,
//         content,
//       },
//     });
//   }
// }


const targetPostId = pid(postData[0].content);

const commentUsers = [
  'youssef@example.com',
  'lina@example.com',
  'omar@example.com',
  MAIN_EMAIL,
];

for (let i = 0; i < 25; i++) {
  const email = commentUsers[i % commentUsers.length];

  const existing = await prisma.postComment.findFirst({
    where: {
      userId: uid(email),
      postId: targetPostId,
      content: `Test comment ${i + 1}`,
    },
  });

  if (!existing) {
    await prisma.postComment.create({
      data: {
        userId: uid(email),
        postId: targetPostId,
        content: `Test comment ${i + 1} - pagination test`,
      },
    });
  }
}
  // ==========================================
  // 16. DIRECT CONVERSATIONS
  // ==========================================

  async function directConversation(email: string) {
    const otherId = uid(email);
    const directKey = [mainId, otherId].sort().join(':');

    const conversation = await prisma.conversation.upsert({
      where: { directKey },
      update: {},
      create: {
        type: 'DIRECT',
        directKey,
      },
    });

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

    return conversation.id;
  }

  const salmaYoussef = await directConversation('youssef@example.com');
  const salmaLina = await directConversation('lina@example.com');
  const salmaOmar = await directConversation('omar@example.com');

  // ==========================================
  // 17. GROUP CONVERSATION
  // ==========================================

  const group = await prisma.conversation.upsert({
    where: { directKey: 'subol-demo-adventure-group' },
    update: {
      name: 'Atlas Adventure Team',
    },
    create: {
      type: 'GROUP',
      name: 'Atlas Adventure Team',
      directKey: 'subol-demo-adventure-group',
      iconUrl:
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400',
    },
  });

  const groupMembers = [
  MAIN_EMAIL,
  'youssef@example.com',
  'lina@example.com',
  'omar@example.com',
];

for (const email of groupMembers) {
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
  // 18. MESSAGES
  // ==========================================

  const messageData = [
    {
      conversationId: salmaYoussef,
      email: 'youssef@example.com',
      content: 'Hey Salma! Are you ready for our next adventure?',
    },
    {
      conversationId: salmaYoussef,
      email: MAIN_EMAIL,
      content: 'Of course! I am so excited!',
    },
    {
      conversationId: salmaYoussef,
      email: 'youssef@example.com',
      content: 'Let us go hiking this weekend.',
    },
    {
      conversationId: salmaLina,
      email: 'lina@example.com',
      content: 'Hi Salma! I saw your latest trip photos.',
    },
    {
      conversationId: salmaLina,
      email: MAIN_EMAIL,
      content: 'Thank you! We should travel together.',
    },
    {
      conversationId: salmaOmar,
      email: 'omar@example.com',
      content: 'Do you know any good camping destinations?',
    },
    {
      conversationId: group.id,
      email: MAIN_EMAIL,
      content: 'Welcome everyone to our Atlas Adventure group!',
    },
    {
      conversationId: group.id,
      email: 'youssef@example.com',
      content: 'I will bring the camping equipment.',
    },
    {
      conversationId: group.id,
      email: 'lina@example.com',
      content: 'I will take care of the photos!',
    },
    {
      conversationId: group.id,
      email: 'omar@example.com',
      content: 'Perfect! See you all soon.',
    },
  ];

  for (const item of messageData) {
    const existing = await prisma.message.findFirst({
      where: {
        conversationId: item.conversationId,
        senderId: uid(item.email),
        content: item.content,
      },
    });

    if (!existing) {
      await prisma.message.create({
        data: {
          conversationId: item.conversationId,
          senderId: uid(item.email),
          content: item.content,
        },
      });
    }
  }

  // ==========================================
  // 19. NOTIFICATIONS
  // ==========================================

  const notificationData = [
    {
      actor: 'fatima.test@example.com',
      type: 'FRIEND_REQUEST' as const,
      title: 'New friend request',
      message: 'Fatima Zahra sent you a friend request.',
      entityType: 'FRIENDSHIP',
      entityId: null,
      isRead: false,
    },
    {
      actor: 'youssef@example.com',
      type: 'FRIEND_ACCEPTED' as const,
      title: 'Friend request accepted',
      message: 'Youssef is now your friend!',
      entityType: 'FRIENDSHIP',
      entityId: null,
      isRead: true,
    },
    {
      actor: 'omar@example.com',
      type: 'GROUP_ADDED' as const,
      title: 'Added to a group',
      message: 'You were added to Atlas Adventure Team.',
      entityType: 'CONVERSATION',
      entityId: group.id,
      isRead: false,
    },
  ];

  for (const item of notificationData) {
    const existing = await prisma.notification.findFirst({
      where: {
        userId: mainId,
        actorId: uid(item.actor),
        type: item.type,
        title: item.title,
        message: item.message,
      },
    });

    if (!existing) {
    const { actor, ...notification } = item;

    await prisma.notification.create({
      data: {
        userId: mainId,
        actorId: uid(actor),
        ...notification,
      },
    });
  }
  }

  // ==========================================
  // 20. VERIFICATION
  // ==========================================

  const [
    usersCount,
    destinationsCount,
    activitiesCount,
    tripsCount,
    participantsCount,
    friendshipsCount,
    postsCount,
    likesCount,
    commentsCount,
    conversationsCount,
    messagesCount,
    notificationsCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.destination.count(),
    prisma.activity.count(),
    prisma.trip.count(),
    prisma.tripParticipant.count(),
    prisma.friendship.count({
      where: {
        OR: [
          { senderId: mainId },
          { receiverId: mainId },
        ],
      },
    }),
    prisma.post.count(),
    prisma.postLike.count(),
    prisma.postComment.count(),
    prisma.conversation.count(),
    prisma.message.count(),
    prisma.notification.count({
      where: { userId: mainId },
    }),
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
    users: usersCount,
    destinations: destinationsCount,
    activities: activitiesCount,
    trips: tripsCount,
    participants: participantsCount,
    friendships: friendshipsCount,
    posts: postsCount,
    likes: likesCount,
    comments: commentsCount,
    conversations: conversationsCount,
    messages: messagesCount,
    notifications: notificationsCount,
  });

  console.log('\nEverything is linked to the main account where applicable.');
  console.log('Existing non-demo records are preserved.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
