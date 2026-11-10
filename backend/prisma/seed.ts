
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
        throw new Error('DATABASE_URL is missing.');
    }

    const adapter = new PrismaPg({ connectionString });
    const prisma = new PrismaClient({ adapter });

    try {
        // 1. Create or retrieve the USER role
        const role = await prisma.role.upsert({
            where: { name: 'USER' },
            update: {},
            create: {
                name: 'USER',
                description: 'Regular test user',
            },
        });

        // 2. Create or retrieve the test user
        const passwordHash = await bcrypt.hash('Password123!', 10);

        const user = await prisma.user.upsert({
            where: { email: 'test@example.com' },
            update: {},
            create: {
                email: 'test@example.com',
                passwordHash,
                roleId: role.id,
            },
        });

        // 3. Create or retrieve the user's profile
        await prisma.profile.upsert({
            where: { userId: user.id },
            update: {},
            create: {
                userId: user.id,
                firstName: 'Salma',
                lastName: 'Amrani',
                userName: 'salma_test',
                bio: 'Test account for checklist development.',
                location: 'Agadir, Morocco',
            },
        });

        // 4. Create or retrieve the destination
        let destination = await prisma.destination.findFirst({
            where: { name: 'Agadir' },
        });

        if (!destination) {
            destination = await prisma.destination.create({
                data: {
                    name: 'Agadir',
                    description: 'Discover Agadir in Morocco.',
                    region: 'Souss-Massa',
                },
            });
        }

        // 5. Create the test trip if it doesn't exist
        let trip = await prisma.trip.findFirst({
            where: {
                creatorId: user.id,
                title: 'Agadir Coastal Adventure',
            },
        });

        if (!trip) {
            trip = await prisma.trip.create({
                data: {
                    title: 'Agadir Coastal Adventure',
                    description: 'Explore the coast, hike, and camp near Agadir.',
                    startDate: new Date('2026-11-10T08:00:00.000Z'),
                    endDate: new Date('2026-11-12T18:00:00.000Z'),
                    status: 'DRAFT',
                    difficulty: 'BEGINNER',
                    maxParticipants: 12,
                    creatorId: user.id,
                    mainDestinationId: destination.id,
                },
            });
        }

        console.log('Seed completed successfully!');
        console.log('User ID:', user.id);
        console.log('Trip ID:', trip.id);
        console.log('Trip title:', trip.title);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
});
