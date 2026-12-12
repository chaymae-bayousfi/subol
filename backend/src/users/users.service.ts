import { Injectable, NotFoundException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PresenceGateway } from '../PresenceUser/presence-user/presence.gateway';
@Injectable()
export class UsersService {

    constructor(private prisma: PrismaService,private pres: PresenceGateway,) {}
    
    async getstats(){
        const [users, destinations, activities, trips] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.destination.count(),
            this.prisma.activity.count(),
            this.prisma.trip.count(),
        ]);
        return {
            TotalUsers: users,
            Destinations: destinations,
            Activities: activities,
            TotalTrips: trips,
        };
    }

    async userManagementstats(){
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7 + 1);
        const [users, activeusers, newusers, adminusers] = await Promise.all([
            this.prisma.user.count({
                where:{role:{name: 'USER'}}
            }),
            this.prisma.user.count({
            where: { isActive: true },
            }),
            this.prisma.user.count({
                where:{ createdAt:{gte : sevenDaysAgo}}
            }),
            this.prisma.user.count({
                where: {role:{name:'ADMIN'}}
            }),
        ]);
        return{
            TotalUsers: users,
            NewUsers: newusers,
            ActiveUsers: activeusers,
            TotalAdminUsers: adminusers,
        };
    }

    async profilecontent(){
        return await this.prisma.user.findMany({
            select:{
                id: true,
                profile: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        userName: true,
                        bio: true,
                        location: true,
                        avatarUrl: true,
                    }
                },
                isActive: true,
                email:true,
                role: {
                   select: {
                        name: true,
                   },
                },
                createdAt: true,
                updatedAt: true,
            },
            orderBy:{
                createdAt: 'desc'
            },
        });
    }

    async usersProfiles(search?: string) {
        const trimmedSearch = search?.trim();
        const terms = trimmedSearch ? trimmedSearch.split(/\s+/) : [];
        return await this.prisma.user.findMany({
            where: terms.length
            ? {
                AND: terms.map((term) => ({
                    profile: {
                    OR: [
                        { firstName: { contains: term, mode: 'insensitive' } },
                        { lastName: { contains: term, mode: 'insensitive' } },
                        { userName: { contains: term, mode: 'insensitive' } },
                    ],
                    },
                })),
                }
            : undefined,
            select: {
            id: true,
            profile: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    userName: true,
                    avatarUrl: true,
                },
            },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async removeUser(id: string, currentUserId: string) {
        try {
        if (id === currentUserId) {
            throw new ForbiddenException('You cannot delete your own account');
        }
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (user.role.name === 'ADMIN') {
            throw new ForbiddenException('Admin users cannot be deleted');
        }
        await this.prisma.user.delete({
            where: { id },
        });
        return {
            message: 'User deleted successfully',
        };
        } catch (error) {
        console.error('DELETE USER ERROR:', error);
        if (error instanceof NotFoundException || error instanceof ForbiddenException) {
            throw error;
        }
        throw new InternalServerErrorException(
            'Failed to delete user',
        );
        }
    }
    async isActive(id: string, currentUserId: string) {
        try {
        if (id === currentUserId) {
            throw new ForbiddenException('You cannot change your own status');
        }
        const user = await this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                isActive: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (user.role.name === 'ADMIN') {
            throw new ForbiddenException('Admin users cannot be deactivated');
        }
        const updatedUser = await this.prisma.user.update({
            where: { id },
            data: {
                isActive: !user.isActive,
            },
            select: {
                id: true,
                email: true,
                isActive: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        if (!updatedUser.isActive) {
            await this.prisma.session.deleteMany({
                where: { userId: id },
            });
            this.pres.disconnectUser(id);
        }
        return {
            message: updatedUser.isActive
                ? 'User activated successfully'
                : 'User deactivated successfully',
            user: updatedUser,
        };
        } catch (error) {
            if (error instanceof NotFoundException || error instanceof ForbiddenException) {
                throw error;
            }
            throw error;
        }
    }
}
