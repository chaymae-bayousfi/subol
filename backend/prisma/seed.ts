import dotenv from "dotenv";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  ActivityCategory,
  TripDifficulty,
  Region,
  Season,
} from "../src/generated/prisma/client";
import * as fs from "node:fs/promises";
dotenv.config({
  path: path.resolve(process.cwd(), "../.env"),
});

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  }),
});

// Image URLs are served by the backend at /uploads/* from backend/uploads/public/*
// (see src/main.ts), so the files belong in backend/uploads/public/activities and
// backend/uploads/public/destinations.

type ActivitySeed = {
  name: string;
  description: string;
  category: ActivityCategory;
  difficulty: TripDifficulty;
  imageUrl: string;
};

type DestinationSeed = {
  name: string;
  description: string;
  season: Season;
  activities: string[]; // must match ActivitySeed.name exactly
  region: Region;
  category: string;
  location: string;
  duration: string;
  latitude: number;
  longitude: number;
  mainImageUrl: string;
  images?: string[]; // optional additional images for the destination
};

const activities: ActivitySeed[] = [
  {
    name: "Horse Riding",
    description: "Explore natural landscapes and coastal trails on horseback. Visitors can enjoy a different perspective of the surrounding scenery while experiencing a traditional outdoor activity.",
    category: ActivityCategory.RELAXATION,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/horseRiding.jpg",
  },
  {
    name: "Swimming",
    description: "Enjoy swimming in natural waters, from peaceful beaches to refreshing coastal areas. It is a relaxing activity that allows visitors to cool off and enjoy the surrounding nature.",
    category: ActivityCategory.WATER_SPORTS,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/swiming.png",
  },
  {
    name: "Fishing",
    description: "Experience traditional or recreational fishing along the coast or near natural waters. Visitors can enjoy peaceful moments by the water while discovering local fishing environments.",
    category: ActivityCategory.WATER_SPORTS,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/fishin.png",
  },
  {
    name: "Walking",
    description: "Explore natural landscapes on foot while enjoying fresh air, beautiful scenery, and peaceful surroundings. This activity is suitable for visitors looking for a relaxing outdoor experience.",
    category: ActivityCategory.RELAXATION,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/walking.png",
  },
  {
    name: "Hiking",
    description: "Discover natural landscapes through outdoor walking trails, exploring mountains, valleys, and scenic viewpoints. Hiking offers an opportunity to enjoy nature while staying physically active.",
    category: ActivityCategory.MOUNTAIN_SPORTS,
    difficulty: TripDifficulty.INTERMEDIATE,
    imageUrl: "/uploads/activities/hiking.png",
  },
  {
    name: "Photography",
    description: "Capture beautiful landscapes, wildlife, traditional villages, and memorable moments. This activity allows visitors to discover and preserve the natural and cultural beauty of their destination.",
    category: ActivityCategory.RELAXATION,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/photography.webp",
  },
  {
    name: "Mountain Trekking",
    description: "Explore mountain trails through challenging landscapes, steep paths, and high-altitude routes. Mountain trekking offers breathtaking panoramic views and an unforgettable outdoor adventure.",
    category: ActivityCategory.MOUNTAIN_SPORTS,
    difficulty: TripDifficulty.INTERMEDIATE,
    imageUrl: "/uploads/activities/moutain-trekking.jpg",
  },
  {
    name: "Stargazing",
    description: "Enjoy observing the night sky away from city lights, discovering stars and constellations in peaceful natural surroundings. It is especially enjoyable in desert and remote mountain destinations.",
    category: ActivityCategory.RELAXATION,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/stargazing.jpg",
  },
  {
    name: "Sandboarding",
    description: "Experience the excitement of sliding down golden sand dunes using a specially designed board. This adventurous activity is perfect for visitors looking for fun and excitement in the desert.",
    category: ActivityCategory.DESERT_SPORTS,
    difficulty: TripDifficulty.INTERMEDIATE,
    imageUrl: "/uploads/activities/Sandboarding.png",
  },
  {
    name: "Camel Trekking",
    description: "Discover desert landscapes through traditional camel journeys across vast sand dunes. Visitors can experience the peaceful atmosphere of the Sahara and enjoy beautiful desert sunsets.",
    category: ActivityCategory.DESERT_SPORTS,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/camelTrekking.jpg",
  },
  {
    name: "Mountain Climbing",
    description: "Challenge yourself by climbing high mountain peaks through demanding routes and rocky terrain. This activity requires physical preparation, proper equipment, and attention to mountain safety.",
    category: ActivityCategory.MOUNTAIN_SPORTS,
    difficulty: TripDifficulty.EXPERT,
    imageUrl: "/uploads/activities/mountain-climbing.jpg",
  },
  {
    name: "Mountain Exploration",
    description: "Discover remote mountain areas, traditional villages, hidden valleys, and impressive natural landscapes. It is an opportunity to experience the beauty and diversity of mountain environments.",
    category: ActivityCategory.MOUNTAIN_SPORTS,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/mountain-explore.webp",
  },
  {
    name: "Waterfall Visiting",
    description: "Explore beautiful natural waterfalls surrounded by mountains, forests, and rivers. Visitors can enjoy the peaceful atmosphere, admire the scenery, and discover hidden natural spots.",
    category: ActivityCategory.RELAXATION,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/waterfallVisiting.webp",
  },
  {
    name: "Picnicking",
    description: "Enjoy outdoor meals with family or friends in beautiful natural surroundings. It is a relaxing way to spend time together while appreciating mountain, lake, or countryside landscapes.",
    category: ActivityCategory.RELAXATION,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/picnicking.jpg",
  },
  {
    name: "Snow Trekking",
    description: "Explore snow-covered mountain trails during winter while enjoying spectacular snowy landscapes. This activity requires suitable winter clothing, proper footwear, and awareness of mountain conditions.",
    category: ActivityCategory.WINTER_SPORTS,
    difficulty: TripDifficulty.INTERMEDIATE,
    imageUrl: "/uploads/activities/snowTrekking.webp",
  },
  {
    name: "Surfing",
    description: "Ride ocean waves using a surfboard while enjoying the Atlantic coastline. Surfing combines balance, physical coordination, and ocean skills, making it a popular activity among water sports enthusiasts.",
    category: ActivityCategory.WATER_SPORTS,
    difficulty: TripDifficulty.INTERMEDIATE,
    imageUrl: "/uploads/activities/surfing.jpg",
  },
  {
    name: "Kitesurfing",
    description: "Experience an exciting water sport that combines surfing with a controllable kite. Strong coastal winds allow visitors to glide across the water and enjoy an adventurous experience.",
    category: ActivityCategory.WATER_SPORTS,
    difficulty: TripDifficulty.EXPERT,
    imageUrl: "/uploads/activities/Kitesurfin.jpg",
  },
  {
    name: "Windsurfing",
    description: "Enjoy a water sport that combines sailing and surfing using a board equipped with a sail. It is especially popular in coastal destinations with favorable wind conditions.",
    category: ActivityCategory.WATER_SPORTS,
    difficulty: TripDifficulty.INTERMEDIATE,
    imageUrl: "/uploads/activities/windsurfing.jpg",
  },
  {
    name: "Camel Riding",
    description: "Experience a traditional camel ride along sandy beaches or through beautiful natural landscapes. It offers a unique way to discover the surroundings and enjoy memorable outdoor moments.",
    category: ActivityCategory.RELAXATION,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/camelRiding.jpg",
  },
  {
    name: "Beach Walking",
    description: "Take peaceful walks along sandy beaches while enjoying ocean views, fresh sea air, and beautiful coastal sunsets. It is a simple and relaxing way to explore the coastline.",
    category: ActivityCategory.RELAXATION,
    difficulty: TripDifficulty.BEGINNER,
    imageUrl: "/uploads/activities/beach-walking.jpg",
  },
];

const destinations: DestinationSeed[] = [
  {
    name: "Beach Makram",
    description: "Makram Beach is a hidden coastal escape surrounded by the beautiful Rif Mountains and the clear blue waters of the Mediterranean Sea. Known for its natural scenery and peaceful atmosphere, it is an ideal destination for visitors looking to disconnect from busy city life and enjoy nature. Its secluded setting makes it especially appealing for relaxing by the sea, enjoying the sound of the waves, and spending quiet moments with family or friends.",
    season: Season.SUMMER,
    activities: ["Swimming", "Fishing", "Walking"],
    region: Region.TANGER_TETOUAN_ALHOCEIMA,
    category: "Beach Escape",
    location: "Rouadi, Al Hoceima",
    duration: "From 1 to 3 Days",
    latitude: 35.2,
    longitude: -4.1,
    mainImageUrl: "/uploads/destinations/Beach-Makram.png",
    images:[ "/uploads/destinations/makram6.webp",
     "/uploads/destinations/makram3.png",
     "/uploads/destinations/makram4.png",
     "/uploads/destinations/makram2r.png",
    ]
    },
  {
    name: "Fahs Lamhar",
    description: "Discover the natural beauty of Fahs Lamhar, a peaceful mountain plateau near Tetouan, surrounded by green hills, rocky landscapes, and breathtaking views. Visitors can explore the area, enjoy the fresh mountain air, and hike up to the summit of Jbel Lbyed (Jbel Labyad), where they can admire panoramic views of the surrounding mountains, the Mediterranean coast, and Smir Dam. It's a perfect escape for hiking and photography.",
    season: Season.WINTER,
    activities: ["Hiking", "Photography", "Mountain Trekking"],
    region: Region.TANGER_TETOUAN_ALHOCEIMA,
    category: "Mountain Escape",
    location: "Tetouan, Village Sadina",
    duration: "From 1 to 3 Days",
    latitude: 35.55,
    longitude: -5.45,
    mainImageUrl: "/uploads/destinations/Mountain-fahsslmahr.png",
    images:[
      "/uploads/destinations/fahss1.jpg",
      "/uploads/destinations/fahss3.jpg",
      "/uploads/destinations/fahss4.jpg",
      "/uploads/destinations/Fahss2.webp",
    ]
  },
  {
    name: "Erg Chebbi",
    description: "Discover the breathtaking beauty of Merzouga-Erg Chebbi, where vast golden sand dunes stretch across the Sahara Desert. Enjoy camel rides at sunset, try sandboarding on the dunes, or explore the desert on a 4x4 adventure. As night falls, relax at a desert camp, enjoy traditional music, and admire the star-filled sky. It's a perfect destination for adventure, peaceful moments, and an unforgettable camping experience in Morocco.",
    // Best in spring and autumn; the schema holds a single season.
    season: Season.SPRING,
    activities: ["Stargazing", "Sandboarding", "Camel Trekking"],
    region: Region.DRAA_TAFILALET,
    category: "Desert Adventure",
    location: "Merzouga, Erg Chebbi",
    duration: "From 3 to 5 Days",
    latitude: 31.1381,
    longitude: -3.9276,
    mainImageUrl: "/uploads/destinations/Erg-Chebbi.jpg",
    images:[
      "/uploads/destinations/chebi1.jpg",
      "/uploads/destinations/chebi2.jpg",
      "/uploads/destinations/chebi3.jpg",
      "/uploads/destinations/chebi4.jpg",
    ]
  },
  {
    name: "Megdaz",
    description: "Megdaz is a historic Amazigh village located in the High Atlas Mountains, in Azilal Province, approximately 76 km from Demnate. Situated at an altitude of around 2,000 to 2,100 meters, it is considered one of the oldest Amazigh villages in the region. Its traditional earthen houses and kasbahs reflect centuries of history, when the village was an important center for settlement, agriculture, and trade in the Tassaout Valley. The area is rich in historical architecture, ancient sites, traditional water mills, and spectacular mountain landscapes. It is also surrounded by impressive mountain peaks, including Jbel Ifoulou (2,170 m), Jbel Anghomar (3,608 m), and Jbel Rat (3,800 m). The journey from Demnate offers breathtaking mountain scenery, although the road is difficult and takes approximately three hours. The region is especially beautiful in winter when the mountains are covered with snow. Nearby natural attractions include Imi n'Ifri, Tazarine Waterfall, and Iken Waterfall.",
    season: Season.WINTER,
    activities: ["Hiking", "Mountain Climbing", "Mountain Exploration", "Photography", "Waterfall Visiting"],
    region: Region.BENI_MELLAL_KHENIFRA,
    category: "Mountain Escape",
    location: "Megdaz, Azilal Province, High Atlas Mountains",
    duration: "From 7 to 10 Days",
    latitude: 31.7167,
    longitude: -6.2833,
    mainImageUrl: "/uploads/destinations/Megdaz.jpg",
    images:[
      "/uploads/destinations/megdaz1.webp",
      "/uploads/destinations/megdaz2.webp",
      "/uploads/destinations/megdaz3.webp",
      "/uploads/destinations/megdaz4.webp",
    ]
  },
  {
    name: "Lake Isli",
    description: "Lake Isli is a spectacular high-altitude mountain lake located near Imilchil, in the Eastern High Atlas Mountains of Morocco. Situated at approximately 2,270 meters above sea level, it is one of the largest and deepest natural lakes in North Africa, covering an area of around 2.55 km² and reaching a depth of approximately 95 meters. Surrounded by impressive mountains and rocky landscapes, the lake offers a peaceful natural escape for visitors looking to discover the beauty of the Moroccan Atlas. Lake Isli is closely associated with its neighboring Lake Tislit, forming a famous pair of mountain lakes whose Amazigh names mean 'The Groom' and 'The Bride'. According to a traditional Amazigh legend, the two lakes were formed from the tears of two lovers who were forbidden to marry. The area is ideal for hiking, photography, camping, picnics, and discovering Amazigh culture. During winter, the surrounding mountains can be covered with snow, creating breathtaking scenery.",
    season: Season.SUMMER,
    activities: ["Hiking", "Photography", "Mountain Exploration"],
    region: Region.DRAA_TAFILALET,
    category: "Mountain Escape",
    location: "Imilchil, Midelt Province, Drâa-Tafilalet",
    duration: "From 1 to 3 Days",
    latitude: 32.2175,
    longitude: -5.5425,
    mainImageUrl: "/uploads/destinations/lac-islit.jpg",
    images: [
      "/uploads/destinations/isli1.webp",
      "/uploads/destinations/isli2.jpg",
      "/uploads/destinations/isli3.jpg",
      "/uploads/destinations/isli4.webp",
    ]
  },
  {
    name: "Mount Toubkal",
    description: "Mount Toubkal is located in the High Atlas Mountains, in Al Haouz Province, Morocco. Reaching an altitude of 4,167 meters, it is the highest mountain in North Africa and the Arab world. The journey to its summit usually starts from the beautiful mountain village of Imlil, a popular destination for international visitors and hiking enthusiasts. The trekking route passes through the traditional village of Aremd and the famous Sidi Chamharouch shrine before reaching the Toubkal mountain refuges, located at approximately 3,207 meters above sea level. These refuges provide accommodation and a resting place for hikers before continuing their journey to the summit. Most visitors spend the night at the refuge and begin the final ascent early the following morning, often before sunrise. The challenging mountain trail offers breathtaking views of the High Atlas, rocky landscapes, and spectacular snow-covered peaks during winter. The destination is ideal for hiking, mountain climbing, camping, and adventure tourism.",
    season: Season.SUMMER,
    activities: ["Hiking", "Mountain Climbing", "Photography", "Mountain Exploration", "Snow Trekking"],
    region: Region.MARRAKECH_SAFI,
    category: "Mountain Adventure",
    location: "Imlil, Al Haouz Province, High Atlas Mountains",
    duration: "From 1 to 3 Days",
    latitude: 31.0619,
    longitude: -7.9161,
    mainImageUrl: "/uploads/destinations/Mount-Toubkal.jpg",
    images:[
      "/uploads/destinations/toubkal1.webp",
      "/uploads/destinations/toubkal12.webp",
      "/uploads/destinations/toubkal3.webp",
      "/uploads/destinations/toubkal4.webp",
    ]
  },
  {
    name: "Sidi Kaouki",
    description: "Sidi Kaouki is a charming coastal village located approximately 25 km south of Essaouira, in Essaouira Province, Morocco. Situated along the Atlantic Ocean, it is famous for its long sandy beaches, beautiful natural landscapes, and peaceful atmosphere. The destination is particularly popular among surfers and water sports enthusiasts thanks to its powerful waves and favorable coastal winds. Visitors can enjoy surfing, kitesurfing, windsurfing, horseback riding, camel rides, beach walks, and photography. During summer, the strong trade winds make it a popular destination for kitesurfing and windsurfing, while the cooler months offer favorable conditions for surfing. The village is also part of the Argan Biosphere Reserve and is known for its traditional production of argan oil, honey, and amlou. Visitors can also discover the historic shrine of Sidi Kaouki, which gave the village its name. With its wide beaches, traditional atmosphere, and spectacular Atlantic sunsets, Sidi Kaouki is an ideal destination for adventure, relaxation, and nature lovers.",
    season: Season.SUMMER,
    activities: ["Surfing", "Kitesurfing", "Windsurfing", "Horse Riding", "Camel Riding", "Beach Walking", "Photography"],
    region: Region.MARRAKECH_SAFI,
    category: "Beach Escape",
    location: "Sidi Kaouki, Essaouira Province",
    duration: "From 1 to 3 Days",
    latitude: 31.35556,
    longitude: -9.79722,
    mainImageUrl: "/uploads/destinations/Sidi-Kaouki.jpg",
    images:[
      "/uploads/destinations/kaouki1.webp",
      "/uploads/destinations/kaouki3.webp",
      "/uploads/destinations/kaouki2.webp",
      "/uploads/destinations/kaouki5.webp",
    ]
  },
];

// Activity and Destination have no unique column, so match on name to keep
// the seed safe to run more than once.
async function upsertActivity(data: ActivitySeed): Promise<string> {
  const existing = await prisma.activity.findFirst({ where: { name: data.name } });
  if (existing) {
    await prisma.activity.update({ where: { id: existing.id }, data });
    return existing.id;
  }
  const created = await prisma.activity.create({ data });
  return created.id;
}

async function upsertDestination(
  { activities: activityNames, images = [], ...data }: DestinationSeed,
  activityIds: Map<string, string>,
): Promise<void> {
  const ids = activityNames.map((name) => {
    const id = activityIds.get(name);

    if (!id) {
      throw new Error(
        `Destination "${data.name}" references unknown activity "${name}"`,
      );
    }

    return id;
  });

  const existing = await prisma.destination.findFirst({
    where: { name: data.name },
  });

  const destination = existing
    ? await prisma.destination.update({
        where: { id: existing.id },
        data: {
          ...data,
          images: {
            deleteMany: {},
            create: images.map((url) => ({ imageUrl:url })),
          },
        },
      })
    : await prisma.destination.create({
        data: {
          ...data,
          images: {
            create: images.map((url) => ({ imageUrl:url })),
          },
        },
      });

  await prisma.destinationActivity.deleteMany({
    where: { destinationId: destination.id },
  });

  await prisma.destinationActivity.createMany({
    data: ids.map((activityId) => ({
      destinationId: destination.id,
      activityId,
    })),
  });
}

async function copySeedImages() {
  const sourceDir = path.resolve(process.cwd(), "uploads");

  const destinationsSource = path.join(sourceDir, "destinations");
  const activitiesSource = path.join(sourceDir, "activities");

  const destinationsTarget = path.join(
    sourceDir,
    "public",
    "destinations",
  );

  const activitiesTarget = path.join(
    sourceDir,
    "public",
    "activities",
  );

  await fs.mkdir(destinationsTarget, { recursive: true });
  await fs.mkdir(activitiesTarget, { recursive: true });

  await fs.cp(destinationsSource, destinationsTarget, {
    recursive: true,
  });

  await fs.cp(activitiesSource, activitiesTarget, {
    recursive: true,
  });

  const fahsImage = path.join(
    destinationsTarget,
    "fahsslmahr.png.png",
  );

  await fs.copyFile(
    fahsImage,
    path.join(destinationsTarget, "Mountain-fahsslmahr.png"),
  );

  console.log("Seed images copied successfully.");
}
async function main() {
  await copySeedImages();
  const activityIds = new Map<string, string>();
  for (const activity of activities) {
    activityIds.set(activity.name, await upsertActivity(activity));
  }
  console.log(`Seeded ${activityIds.size} activities`);

  for (const destination of destinations) {
    await upsertDestination(destination, activityIds);
  }
  console.log(`Seeded ${destinations.length} destinations`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });