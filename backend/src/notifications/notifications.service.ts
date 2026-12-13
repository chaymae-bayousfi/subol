import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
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
            include: {
                actor: {
                    select: {
                        id: true,
                        profile: { select: { userName: true, avatarUrl: true } },
                    },
                },
            },
        })
        this.notificationsGateway.sendNotification(data.userId,notification)

        return notification;
    }

    async getNotifications(userId: string, skip: number) {

        const notifications = await this.prisma.notification.findMany({
                where: { userId },
                orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
                skip,
                take: 20,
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
            });
        return {
            notifications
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

    async markAllAsRead(userId: string) {
        await this.prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true },
        })
        return { ok: true }
    }

}


