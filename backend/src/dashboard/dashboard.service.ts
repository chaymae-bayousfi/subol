import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { PresenceUserService } from "../PresenceUser/presence-user/presence-user.service";


@Injectable()
export class DashboardService {
    constructor(private readonly prisma: PrismaService,
        private readonly presence : PresenceUserService,
    ){}

    async getStats(userId: string) {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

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

        const [myTrips, upcomingTrips, myFriends, sharedMemories] = await Promise.all([
            this.prisma.trip.count({
                where: myTripsFilter,
            }),

            this.prisma.trip.count({
                where: {
                    AND: [
                        myTripsFilter,
                        {
                            OR: [
                                {
                                    status: 'PLANNED',
                                    startDate: { gte: startOfToday },
                                },
                                {
                                    status: 'IN_PROGRESS',
                                },
                            ],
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

            this.prisma.post.count({
                where: {
                    authorId: userId,
                },
            }),
        ]);

        return {
            myTrips,
            upcomingTrips,
            myFriends,
            sharedMemories,
        };
    }

    async getFeaturedDestinations(){
        const destinations = await this.prisma.destination.findMany({
            select: {
               id: true,
               name: true,
               location:  true,
               description: true,
               mainImageUrl: true,
               category: true,
            },
            orderBy: {
                createdAt: 'desc',
            },

            take: 3,
        });

        return destinations.map((destination) => ({
            id: destination.id,
            name: destination.name,
            location: destination.location ?? '',
            description: destination.description,
            image: destination.mainImageUrl ?? '',
            category: destination.category ?? '',
        }));
    }
    async getUpcomingTrips(userId: string) {
        const today = new Date();

        const trips = await this.prisma.trip.findMany({
            where: {
                OR: [
                    {
                        status: 'PLANNED',
                        startDate: {gte: today},
                    },
                    {
                        status: 'IN_PROGRESS',
                    },

                ],
                AND: [
                    {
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
                    }
                ]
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
               mainDestination: {
                select: {
                    name: true,
                    location: true,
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
            location: trip.mainDestination.location ?? trip.mainDestination.name,
            startDate: trip.startDate.toISOString(),
            endDate: trip.endDate.toISOString(),
            status: trip.status,
            participants: trip.participants,
        }));
    }

    async getFriendsPreview(userId: string){
        const friendships = await this.prisma.friendship.findMany({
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
                               userName: true,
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
                                userName: true,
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

        return friendships.map((friendship) => {
            const friend = friendship.senderId === userId ? 
                            friendship.receiver :
                            friendship.sender;

            return {
                id: friend.id,
                name: friend.profile?.userName ?? 'Unknown User',
                avatarUrl: friend.profile?.avatarUrl ?? null,
                isOnline: this.presence.isOnline(friend.id),
                friendshipStatus: friendship.status,
            };
        }).sort((a, b) => Number(b.isOnline) - Number(a.isOnline)).slice(0,4);
    }
}