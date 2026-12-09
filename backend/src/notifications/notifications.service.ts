import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { BadRequestException } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class NotificationsService {
    constructor(private readonly prisma:PrismaService,private notificationsGateway: NotificationsGateway){}

    async createNotif(data: CreateNotificationDto)
    {
        const notification = await this.prisma.notification.create({
            data: {
                userId: data.userId,
                actorId: data.actorId,
                type: data.type,
                title: data.title,
                message: data.message,
                entityType: data.entityType,
                entityId: data.entityId,
            },
            })
        this.notificationsGateway.sendNotification(data.userId,notification)

        return notification;
    }

    async getNotifications(userId: string, page: number, limit: number) {
        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) 
        {
            throw new BadRequestException('Invalid page or limit')
        }

        const skip = (page - 1) * limit;

        const [notifications, total] = await Promise.all([
            this.prisma.notification.findMany({
                where: { userId },
                orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
                skip,
                take: limit,
                include: {
                    actor: {
                        select: {
                            id: true,
                            profile: {
                                select: { userName: true, avatarUrl: true },
                            },
                        },
                    },
                },
            }),
            this.prisma.notification.count({ where: { userId } }),
        ]);

        return {
            notifications,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        }
    }

    async getUnreadCount(userId: string) {
        const count = await this.prisma.notification.count({
            where: {
                userId,
                isRead: false,
            },
        });

        return { count };
    }

    async markNotifAsRead(notifid:string,userId:string){
        const notif = await this.prisma.notification.findFirst({
            where:{
                id:notifid,
                userId : userId
            }
        })
        if(!notif)
            throw new NotFoundException('notif not found')
        await this.prisma.notification.update({
            where:{id:notifid},
            data:{isRead:true}
        })
        return {ok:true}
    }

}


