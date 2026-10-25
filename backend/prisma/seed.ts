import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { error } from 'console';

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!
});

const prisma = new PrismaClient({adapter});

async function main(){
    await prisma.role.upsert({
        where: {name: 'USER'},
        update: {},
        create: {
            name: 'USER',
            description: 'Regular platform user',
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

    console.log('Default roles seeded successfully');
}

main()
    .catch((error)=>{
        console.error(error);
        process.exitCode=1;
    })
    .finally(async ()=>{
        await prisma.$disconnect();
    });