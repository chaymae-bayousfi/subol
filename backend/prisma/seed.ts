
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
        where: {name: 'ADMIN'},
        update: {},
        create: {
            name: 'ADMIN',
            description: 'Platform administrator',
        },
    });
    
    // 2. Define two test users.
    const testUsers = [
      {
        email: 'fatima.test@example.com',
        password: 'Password123!',
        firstName: 'Fatima',
        lastName: 'Test',
        userName: 'fatima_test',
      },
      {
        email: 'sara.test@example.com',
        password: 'Password123!',
        firstName: 'Sara',
        lastName: 'Test',
        userName: 'sara_test',
      },
    ];

    // 3. Create users and their profiles.
    for (const testUser of testUsers) {
      const passwordHash = await bcrypt.hash(testUser.password, 10);

      const user = await prisma.user.upsert({
        where: { email: testUser.email },
        update: {},
        create: {
          email: testUser.email,
          passwordHash,
          roleId: role.id,
        },
      });

      const profile = await prisma.profile.upsert({
        where: { userId: user.id },
        update: {},
        create: {
          userId: user.id,
          firstName: testUser.firstName,
          lastName: testUser.lastName,
          userName: testUser.userName,
          bio: 'Test account for chat development',
          location: 'Morocco',
        },
      });

      console.log(`Created/Found: ${user.email}`);
      console.log(`User ID: ${user.id}`);
      console.log(`Username: ${profile.userName}\n`);
    }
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
        await prisma.destinationActivity.upsert({
          where: {
            destinationId_activityId:{
              destinationId:savedDestination.id,
              activityId: savedActivity.id,
            },
          },
          update: {},
          create:{
            destinationId: savedDestination.id,
            activityId: savedActivity.id,
          },
        });
    }
    }

    console.log('Both test accounts are ready!');
    console.log('Password for both: Password123!');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});

//
