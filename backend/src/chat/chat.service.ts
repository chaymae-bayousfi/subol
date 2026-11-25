import { unlink } from 'fs/promises';
import { BadRequestException, Injectable, NotFoundException,ForbiddenException} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { extname,basename, join} from "path";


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
				files : {
					select : {
						id : true,
						mimeType : true,
						originalName: true,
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

    async sendMsg(me: string,conversationId: string, msg? :string,  file?: Express.Multer.File){

		const content = msg?.trim() || null;

		if (!content && !file)
		{
			throw new BadRequestException('Message must contain text or an image');
		}


		let createdMessage ;

		try {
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
					let verifiedMimeType : string;
					if (file)
					{
						verifiedMimeType = await this.validateFileSignature(file);
					}

					createdMessage = await this.prisma.$transaction(async (tx) => {
					const created_msg = await tx.message.create({
					data: {
						conversationId,
						senderId: me,
						content: content,

					files : file ?
								{
									create : {
										uploaderId : me,
										originalName : file.originalname,
										storedName : file.filename,
										storagePath: `/uploads/private/chatImages/${file.filename}`,
										mimeType: verifiedMimeType,
										fileSize: file.size,
									},
							} : undefined,
				},

				include : {
					sender :{
						select : {
							id : true,
							profile :  {
								select : {
									userName : true,
									avatarUrl : true,
								},
							},
						},
					},
					files : true,
				},
				});

				await tx.conversation.update({
					where : {id : conversationId},
					data : {
						updatedAt : new Date(),
					},
				});

				return created_msg;
			});

			return (
				{
					message : 'message created successfully',
					createdMessage,
				}
			);
		}
		catch(error)
		{
			if (file?.path)
			{
				await this.removeFile(file.path);
			}
			throw error;
		}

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


    private async removeFile(filePath : string)
        {
            try{
                await unlink(filePath);
            }
            catch(error)
            {
                if ((error as NodeJS.ErrnoException).code !== 'ENOENT')
                {
                    throw error;
                }
            }
        }

        private getFullPath(storagePath : string) : string {

            if (!storagePath.startsWith('/uploads/groupsIcons/'))
            {
                throw new BadRequestException('Invalid group icon path');
            }
                const filename = basename(storagePath);

                return join(process.cwd(), 'uploads', 'public','groupsIcons', filename);

            }
        private async validateFileSignature(file  : Express.Multer.File)
            {
                if (!file.path) {
                    throw new BadRequestException('Invalid uploaded file');
                }

                const extension = extname(file.originalname).toLowerCase();

                const {fileTypeFromFile} = await import('file-type');

                const detectedType = await fileTypeFromFile(file.path);

                const allowedTypes: Record<string, string[]> = {
                    'image/jpeg' : ['.jpg', '.jpeg'],
                    'image/png' : ['.png'],
                    'image/webp': ['.webp'],
                };

                if (!detectedType)
                {
                    throw new BadRequestException('Unsupported or invalid image format');
                }

                const allowedExtensions = allowedTypes[detectedType.mime];

                if (!allowedExtensions || !allowedExtensions.includes(extension)) {
                    throw new BadRequestException('Invalid image format');
                }

                return detectedType.mime;

            }

    async uploadGroupIcon(me :string ,conversationId: string, file : Express.Multer.File)
    {

        const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
        });

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }


        if (conversation.type !== 'GROUP')
        {
            throw new BadRequestException('You can only upload icon for a group conversation.');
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
            throw new ForbiddenException('You are not a member of this conversation',);
        }

        if (membership.role !== 'ADMIN')
        {
            throw new ForbiddenException('Only the admins can change the group icon',);
        }

		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}

        const old_icon = conversation.iconUrl;
        const imageUrl = `/uploads/groupsIcons/${file.filename}`;

        let updatedIcon ;
        try{

            updatedIcon = await this.prisma.conversation.update(
                {
                    where :{
                        id : conversationId,
                    },
                    data : {
                        iconUrl : imageUrl,
                    },
                    select : {
                        iconUrl : true,
                    },
                });
        }
        catch(error)
        {
            await this.removeFile(file.path);
            throw error;
        }

        if (old_icon)
        {
            try{
                const oldIconPath = this.getFullPath(old_icon);
                await this.removeFile(oldIconPath);
            }
            catch(error)
            {
                console.error("Could not delete the previous icon");
            }
        }
        return({
            message : 'Icon uploaded successfully',
            updatedIcon ,
        });
    }

     async removeGroupIcon(me :string ,conversationId: string){
          const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
            select : {
                iconUrl : true,
                type : true,
            }
        });

        if (!conversation) {
            throw new NotFoundException('Conversation not found');
        }


        if (conversation.type !== 'GROUP')
        {
            throw new BadRequestException('You can only upload icon for a group conversation.');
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
            throw new ForbiddenException('You are not a member of this conversation',);
        }

        if (membership.role !== 'ADMIN')
        {
            throw new ForbiddenException('Only the admins can remove the group icon',);
        }

        if (!conversation.iconUrl)
        {
            throw new BadRequestException('This group does not have an icon');
        }
        const iconPath = this.getFullPath(conversation.iconUrl);

        const updated = await this.prisma.conversation.update({
            where : {id : conversationId},
            data : {
                iconUrl : null,
            },
        });

        try{
            await this.removeFile(iconPath);
        }
        catch(error)
        {
            console.error('Failed to delete group icon from storage:', error);
        }

        return ( {
            message : 'icon removed successfully',
            updated,
        });

     }


     async removeMessageFile(me : string, conversationId: string, msgId : string,fileId : string){

        const file = await this.prisma.file.findFirst({
            where : {
                id : fileId,
                messageId: msgId,
                postId : null,
                message :{
                    is : {
                        id: msgId,
                        ConversationId :conversationId,
                        senderId : me,
                    },
                },
            },
        });

        if (!file)
        {
            throw new NotFoundException('File not found or your not allowed to delete it',);
        }

        await this.prisma.file.delete({
            where : {id : fileId},
        });

        const filePath = this.getFullFilePath(file.storagePath);

        try{
            await this.removeFile(filePath);
        }
        catch(error)
        {
            console.error('Failed to delete chat image from storage:', error);
        }

        return (
            {
                message : 'Image deleted successfully',
            });
    }

     private getFullFilePath(storagePath : string) : string {


            if (!storagePath.startsWith('/uploads/private/chatImages/'))
            {
                throw new BadRequestException('Invalid file path');
            }
                const filename = basename(storagePath);

                return join(process.cwd(), 'uploads', 'private','chatImages', filename);

            }

    async getMessageFile(me : string, conversationId: string, msgId : string,fileId : string){

         const conversation = await this.prisma.conversation.findUnique({
            where: { id: conversationId },
            select : {
                iconUrl : true,
                type : true,
            }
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
            throw new ForbiddenException('You are not a member of this conversation',);
        }

        const message = await this.prisma.message.findFirst({
            where : {
                id : msgId,
                conversationId,
            },
        });

        if (!message)
        {
            throw new NotFoundException('Message Not found');
        }

        const file = await this.prisma.file.findFirst({
            where : {
                id : fileId,
                messageId : msgId,
                postId : null,
            },
        });

        if (!file)
        {
            throw new NotFoundException('Image not found');
        }

        return file;
    }

}


