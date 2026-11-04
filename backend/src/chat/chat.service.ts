import { BadRequestException, Injectable, NotFoundException} from "@nestjs/common";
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

    get_convs(me: string) {
        return this.prisma.conversation.findMany({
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
    }

    
}

