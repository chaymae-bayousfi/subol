import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { promise } from 'effect/Effect';

@Injectable()
export class CardstatsService {
    constructor(private prisma: PrismaService) {}

    async getstats(){
        const [users, destinations, trips] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.destination.count(),
            // this.prisma.report.count(),
            this.prisma.trip.count(),
        ]);
        return {
            TotalUsers: users,
            Destinations: destinations,
            Reports: 0,
            TotalTrips: trips,
        };
    }
    async userManagementstats(){
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7 + 1);
        const [users, activeusers, newusers, adminusers] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({
            where: { isActive: true },
            }),
            this.prisma.user.count({
                where:{ createdAt:{gte : sevenDaysAgo}}
            }),
            this.prisma.user.count({
                where: {role:{name: 'Admin'}}
            }),
        ]);
        return{
            TotalUsers: users,
            NewUsers: newusers,
            ActiveUsers: activeusers,
            TotalAdminUsers: adminusers,
        };
    }
    // async profilecontent(){
    //     return await this.prisma.user.findMany({
    //         select:{
    //             id: true,
    //             email:true,
    //             role: true,
    //             createdAt: true,
    //         },
    //         orderBy:{
    //             createdAt: 'desc'
    //         },
    //     });
    // }
}