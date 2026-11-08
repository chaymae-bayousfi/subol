import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";


@Injectable()
export class DashboardService {
    constructor(private readonly prisma: PrismaService){}

    async getStats(userId: string) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const myTripsFilter = {
            OR: [
                {creatorId: userId},
                {
                    participants: {
                        some: {
                            userId,
                            status: 'ACCEPTED' as const,
                        },
                    },
                },
            ],
        };

        const [myTrips, upcomingTrips, myFriends] = await Promise.all([
            this.prisma.trip.count({
                where: myTripsFilter,
            }),

            this.prisma.trip.count({
                where: {
                    AND: [
                        myTripsFilter,
                        {
                            status: 'PLANNED',
                            startDate: {gte: today},
                        },
                    ],
                },
            }),

            this.prisma.friendship.count({
                where: {
                    status: 'ACCEPTED',
                    OR: [
                        {senderId: userId},
                        {receiverId: userId},
                    ],
                },
            }),
        ]);

        return {
            myTrips,
            upcomingTrips,
            myFriends,
            sharedMemories: 0,
        };
    }

    async getUpcomingTrips(userId: string) {
        const today = new Date();

        const trips = await this.prisma.trip.findMany({
            where: {
                status: 'PLANNED',
                startDate: {gte: today},
                OR: [
                    {creatorId: userId},
                    {
                        participants: {
                            some: {
                                userId,
                                status: 'ACCEPTED',
                            },
                        },
                    },
                ],
            },

            select: {
               id: true,
               creatorId: true,
               title: true,
               startDate: true,
               endDate: true,
               status: true,

               participants: {
                select: {
                    userId: true,
                    status: true,
                },
               },
            },

            orderBy:{
                startDate: 'asc',
            },

            take: 3,
        });

        return trips.map((trip) => ({
            id: trip.id,
            creatorId: trip.creatorId,
            title: trip.title,
            location: '',
            startDate: trip.startDate.toISOString(),
            endDate: trip.endDate.toISOString(),
            status: trip.status,
            participants: trip.participants,
        }));
    }

    async getFriendsPreview(userId: string){
        const friendships = this.prisma.friendship.findMany({
            where:{
                status: 'ACCEPTED',
                OR: [
                    {senderId: userId},
                    {receiverId: userId},
                ],
            },

            select: {
                senderId: true,
                receiverId: true,
                status: true,

                sender: {
                    select: {
                        id: true,
                        profile: {
                            select: {
                               firstName: true,
                               lastName: true,
                               avatarUrl: true, 
                            },
                        },
                    },
                },

                receiver: {
                    select: {
                        id: true,
                        profile: {
                            select: {
                               firstName: true,
                               lastName: true,
                               avatarUrl: true, 
                            },
                        },
                    },
                },
            },

            orderBy: {
                updatedAt: 'desc',
            },

            take:4,
        });


    }
}