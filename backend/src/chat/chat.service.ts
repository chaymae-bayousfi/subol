import { BadRequestException, Injectable, NotFoundException,ForbiddenException} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";



@Injectable()
export class ChatService{
    constructor(private readonly prisma: PrismaService){}

    async find_create_Direct(me: string, otherId: string){
        if(me === otherId)
            throw new BadRequestException('You can not chat with ursel');
        const other = await this.prisma.user.findUnique({
            where: { id: otherId},
        })
        if(!other)
            throw new NotFoundException('User not found')
        const directKey = [me,otherId].sort().join(':');
        return this.prisma.conversation.upsert({
            where: {
                directKey,
            },
            update: {},
            create: {
                type: 'DIRECT',
                directKey,
                members: {
                    create: [{userId: me},{userId: otherId}],
                },
            },
            include: {
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                profile: {
                                    select: {
                                        userName: true,
                                        firstName: true,
                                        lastName: true,
                                        avatarUrl: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
    }

    async get_convs(me: string) {
        const conversations = await this.prisma.conversation.findMany({
            where: {
            type: 'DIRECT',
            members: {
                some: {
                userId: me,
                },
            },
            messages: {
                some: {},
            },
            },

            include: {
            members: {
                where: {
                userId: {
                    not: me,
                },
                },
                include: {
                user: {
                    select: {
                    id: true,
                    profile: {
                        select: {
                        userName: true,
                        firstName: true,
                        lastName: true,
                        avatarUrl: true,
                        },
                    },
                    },
                },
                },
            },

            messages: {
                take: 1,
                orderBy: {
                sentAt: 'desc',
                },
                select: {
                content: true,
                sentAt: true,
                },
            },
            },

            orderBy: {
            updatedAt: 'desc',
            },
        });
            const result = await Promise.all(
            conversations.map(async (conversation) => {
            const membership = await this.prisma.conversationMember.findUnique({
                where: {
                conversationId_userId: {
                    conversationId: conversation.id,
                    userId: me,
                },
                },
            });

            const unreadCount = await this.prisma.message.count({
                where: {
                conversationId: conversation.id,
                senderId: { not: me },
                sentAt: {
                    gt: membership?.lastReadAt ?? new Date(0),
                },
                },
            });

            return {
                ...conversation,
                unreadCount,
            };
            }),
        );

        return result;
    }


    async getMessages(me: string,conversationId: string,page: number,limit: number,) {
        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            throw new BadRequestException('Invalid page or limit');
        }

        const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
            select: { id: true },
        });

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }

        const membership = await this.prisma.conversationMember.findUnique({
            where: {
            conversationId_userId: {
                conversationId,
                userId: me,
            },
            },
        });

        if (!membership) {
            throw new ForbiddenException(
            'You are not a member of this conversation',
            );
        }

        // Calculate how many messages to skip
        const skip = (page - 1) * limit;

        // Retrieve messages and count them
        const [messages, total] = await Promise.all([
            this.prisma.message.findMany({
            where: { conversationId },
            orderBy: { sentAt: 'desc' },
            skip,
            take: limit,
            include: {
                sender: {
                select: {
                    id: true,
                    profile: {
                    select: {
                        userName: true,
                        firstName: true,
                        lastName: true,
                        avatarUrl: true,
                    },
                    },
                },
                },
            },
            }),

            this.prisma.message.count({
            where: { conversationId },
            }),
        ]);

        return {
            messages: messages.reverse(),
            pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            },
        };
    }

    async assertNotBlocked(me: string, other: string) {
        const blocked = await this.prisma.block.findFirst({
            where: {
            OR: [
                { blockerId: me, blockedId: other },
                { blockerId: other, blockedId: me },
            ],
            },
        });
        if (blocked) throw new ForbiddenException('Unable to send message');
    }

    async sendMsg(me: string,conversationId: string,msg:string){
        const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
            select: {
                id: true,
                type: true,
                members: {
                    select: {
                        userId: true,
                    },
                },
            },
        });

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }

        const membership = await this.prisma.conversationMember.findUnique({
            where: {
            conversationId_userId: {
                conversationId,
                userId: me,
            },
            },
        });

        if (!membership) {
            throw new ForbiddenException(
            'You are not a member of this conversation',
            );
        }

        if (conversation.type === 'DIRECT') {
            const otherMember = conversation.members.find(
                (member) => member.userId !== me
            );

            if (otherMember) {
                await this.assertNotBlocked(me, otherMember.userId);
            }
        }

        return this.prisma.$transaction(async (tx) => {
            const message = await tx.message.create({
            data: {
                conversationId,
                senderId: me,
                content: msg,
            },
            });

            await tx.conversation.update({
            where: { id: conversationId },
            data: {
                updatedAt: new Date(),
            },
            });

            return message;
        });
    }

    async getMemberIds(conversationId: string): Promise<string[]> {
    const members = await this.prisma.conversationMember.findMany({
        where: {
        conversationId: conversationId,
        },
        select: {
        userId: true,
        },
    });

    return members.map((member) => member.userId);
    }
    
    async MarkConvAsRead(me:string,conversationid:string)
    {
        const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationid },
            select: { id: true },
        });

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }

        const membership = await this.prisma.conversationMember.findUnique({
            where: {
            conversationId_userId: {
                conversationId: conversationid,
                userId: me,
            },
            },
        });

        if (!membership) {
            throw new ForbiddenException(
            'You are not a member of this conversation',
            );
        }

        return this.prisma.conversationMember.update({
            where: {
            conversationId_userId: {
                conversationId: conversationid,
                userId: me,
            },
            },
            data:{
                lastReadAt : new Date()
            }
        })
    }
}


