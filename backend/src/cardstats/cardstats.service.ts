import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { promise } from 'effect/Effect';

@Injectable()
export class CardstatsService {
    constructor(private prisma: PrismaService) {}

    async getstats(){
        try {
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
        } catch (error) {
            console.error('CardstatsService.getstats error:', error);
            throw error;
        }
    }
    async userManagementstats(){
        const users = await this.prisma.user.count();
        //active user new users admin users
        return{
            TotalUsers: users,
            NewUsers: 0,
            ActiveUsers: 0,
            TotalAdminUsers: 0,
        };
    }

}