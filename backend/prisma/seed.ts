import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
    adapter,
});

async function main() {
    // 1. Make sure the USER role exists
    const userRole = await prisma.role.upsert({
        where: {
            name: 'USER',
        },
        update: {},
        create: {
            name: 'USER',
        },
    });

    // 2. Make sure the ADMIN role exists
    const adminRole = await prisma.role.upsert({
        where: {
            name: 'ADMIN',
        },
        update: {},
        create: {
            name: 'ADMIN',
        },
    });

    console.log('USER and ADMIN roles are ready.');

    // 3. Find the account that should become admin
    const adminUser = await prisma.user.findUnique({
        where: {
            email: 'admin@test.com',
        },
    });

    if (!adminUser) {
        throw new Error(
            'Admin account not found. Register admin@test.com first.',
        );
    }

    // 4. Promote that account to ADMIN
    await prisma.user.update({
        where: {
            email: 'admin@test.com',
        },
        data: {
            role: {
                connect: {
                    id: adminRole.id,
                },
            },
        },
    });

    console.log('admin@test.com has been promoted to ADMIN.');

    // 5. Check that the normal user still has USER role
    const normalUser = await prisma.user.findUnique({
        where: {
            email: 'user@test.com',
        },
        include: {
            role: true,
        },
    });

    if (normalUser) {
        console.log(
            `Normal user role: ${normalUser.role.name}`,
        );
    } else {
        console.log('user@test.com not found. Register it to test USER access.');
    }

    // Add your existing trip/checklist seed operations here,
    // if they are part of your current seed file.
}

main()
    .catch((error) => {
        console.error('Seed failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });