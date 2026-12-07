import { BadRequestException, Injectable, NotFoundException,ForbiddenException} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { Prisma } from "../generated/prisma/client";



@Injectable()
export class ChatService{
    constructor(private readonly prisma: PrismaService){}

    async find_create_Direct(me: string, otherId: string){
        if(me === otherId)
            throw new BadRequestException('You can not chat with ursel')
        const other = await this.prisma.user.findUnique({
            where: { id: otherId},
        })
        if(!other)
            throw new NotFoundException('User not found')
        const directKey = [me,otherId].sort().join(':')
        const include = {
            members: {
                include: {
                    user: {
                        select: {
                            id: true,
                            profile: {
                                select: { userName: true, firstName: true, lastName: true, avatarUrl: true },
                            },
                        },
                    },
                },
            },
        };

        try {
            return await this.prisma.conversation.upsert({
                where: { directKey },
                update: {},
                create: {
                    type: 'DIRECT',
                    directKey,
                    members: { create: [{ userId: me }, { userId: otherId }] },
                },
                include,
            });
        } 
        catch (error)
        {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
                return this.prisma.conversation.findUniqueOrThrow({ where: { directKey }, include });
            throw error;
        }
    }

    async get_convs(me: string,skip = 0, take = 20) {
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

            orderBy: [{
            updatedAt: 'desc',
            },
            { id: 'desc' }],
            skip,
            take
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

            const unread = await this.prisma.message.findFirst({
                where: {
                    conversationId: conversation.id,
                    senderId: { not: me },
                    sentAt: { gt: membership?.lastReadAt ?? new Date(0) },
                },
                select: { id: true },
            });

            return {
                ...conversation,
                hasUnread: !!unread,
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


    async sendMsg(me: string,conversationId: string,msg:string){
        const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
            select: {
                id: true,
                type: true,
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

        return this.prisma.$transaction(async (tx) => {
            const message = await tx.message.create({
                data: {
                    conversationId,
                    senderId: me,
                    content: msg,
                },
                include: {
                    sender: {
                        select: {
                            id: true,
                            profile: { select: { userName: true, avatarUrl: true } },
                        },
                    },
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

    async get_group_convs(me :string,skip=0,take=20)
    {
        const convs = await this.prisma.conversation.findMany({
            where:{
                type: 'GROUP',
                members: {some: {userId: me}},
            },
            include:{
                messages:{
                    take: 1,
                    orderBy:{sentAt: 'desc'},
                    select:{
                        content:true,
                        sentAt:true,
                        sender:{
                            select:{id:true,profile:{select:{userName:true}}}
                        }
                    }
                }
            },
            orderBy:[{updatedAt:'desc'},{id:'desc'}],
            skip,
            take
        });
        const result = await Promise.all(
            convs.map(async(conv)=>{
                const membership = await this.prisma.conversationMember.findUnique({
                    where:{
                        conversationId_userId:{conversationId:conv.id,userId:me}
                    }
                })
                const unread = await this.prisma.message.findFirst({
                where: {
                    conversationId: conv.id,
                    senderId: { not: me },
                    sentAt: { gt: membership?.lastReadAt ?? new Date(0) },
                },
                select: { id: true },
                })
                return{...conv,hasUnread: !!unread}
            })
        )
        return result
    }

    async hasUnread(me :string)
    {
        const membership = await this.prisma.conversationMember.findMany({
            where:{userId:me},
            select:{conversationId:true,lastReadAt:true}
        });
        if(membership.length === 0)
            return false;
        const unread = await this.prisma.message.findFirst({
            where:{
                senderId:{not:me},
                OR: membership.map((m)=>({
                    conversationId:m.conversationId,
                    sentAt:{gt :m.lastReadAt ?? new Date(0)},
                }))
            },
            select:{id:true}
        })
        return !!unread;
    }
}




