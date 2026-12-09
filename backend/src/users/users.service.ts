import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';
@Injectable()
export class UsersService {

    constructor(private prisma: PrismaService) {}
    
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

    
    async removeUser(id: string) {
        try {
        const user = await this.prisma.user.findUnique({
            where: { id },
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        await this.prisma.user.delete({
            where: { id },
        });
        return {
            message: 'User deleted successfully',
        };
        } catch (error) {
        console.error('DELETE USER ERROR:', error);
        if (error instanceof NotFoundException) {
            throw error;
        }
        throw new InternalServerErrorException(
            'Failed to delete user',
        );
        }
    }
    async isActive(id: string) {
        try {
        const user = await this.prisma.user.findUnique({
        where: { id },
        });
        if (!user) {
        throw new NotFoundException('User not found');
        }
        const updatedUser = await this.prisma.user.update({
            where: { id },
                data: {
                    isActive: !user.isActive,
                },
        });
        return {
            message: updatedUser.isActive
                ? 'User activated successfully'
                : 'User deactivated successfully',
            user: updatedUser,
        };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw error;
        }
    }
}
