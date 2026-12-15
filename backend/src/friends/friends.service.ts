import { BadRequestException, Injectable, NotFoundException} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { PresenceUserService } from "../PresenceUser/presence-user/presence-user.service";
import { NotificationsService } from "../notifications/notifications.service";
import { NotificationType } from "../generated/prisma/enums";
import { isUUID } from "class-validator";
import { Prisma } from "../generated/prisma/client";



@Injectable()
export class FriendsService {
    constructor(private readonly prisma:PrismaService,private readonly presence:PresenceUserService,private readonly notif: NotificationsService){}

    async list_friends_acc(me:string,skip: number){
        const rows = await this.prisma.friendship.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [{ senderId: me , receiver:{isActive:true}}, 
            { receiverId: me , sender:{isActive:true}}],
      },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      skip,
      take: 20,
    });

    return rows.map((fs) => {
      const other = fs.senderId === me ? fs.receiver : fs.sender;
      return {
        friendshipId: fs.id,
        userId: other.id,
        userName: other.profile?.userName,
        firstName: other.profile?.firstName,
        lastName: other.profile?.lastName,
        avatarUrl: other.profile?.avatarUrl,
        isOnline: this.presence.isOnline(other.id)
      };
    });
    }

    async listPendingRequests(me:string,skip: number){
        const rows = await this.prisma.friendship.findMany({
            where:{receiverId:me,status:"PENDING",sender:{isActive:true}},
            include:{
                sender: {include:{profile: true}}
            },
            orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
            skip,
            take: 20,
        })

        return rows.map((fs)=>({
            friendshipId: fs.id,
            userId: fs.sender.id,
            userName: fs.sender.profile?.userName,
            firstName: fs.sender.profile?.firstName,
            lastName: fs.sender.profile?.lastName,
            avatarUrl: fs.sender.profile?.avatarUrl,
        }))


    }

    async listSuggestions(me:string,skip: number){
    const friendships = await this.prisma.friendship.findMany({
        where: {
            OR: [
                { senderId: me },
                { receiverId: me }
            ]
        },
        select: {
            senderId: true,
            receiverId: true
        }
    });
    const excludedIds = new Set<string>([me]);

    friendships.forEach((fs) => {
        excludedIds.add(fs.senderId);
        excludedIds.add(fs.receiverId);
    });


    const users = await this.prisma.user.findMany({
        where: {
            id: {
                notIn: Array.from(excludedIds)
            },
            isActive: true,
            role:{name:{not : 'ADMIN'}},
        },
        include: {
            profile: true
        },
        orderBy: { id: 'asc' },
        skip,
        take: 20,
    });

    return users.map((user) => ({
        userId: user.id,
        userName: user.profile?.userName,
        firstName: user.profile?.firstName,
        lastName: user.profile?.lastName,
        avatarUrl: user.profile?.avatarUrl
    }));

    }

  
    async sendRequest(me:string,receiver:string){
        if (typeof receiver !== "string" || !isUUID(receiver)) {
          throw new BadRequestException("Invalid user id");
        }
        if (me === receiver) {
          throw new BadRequestException("You can't befriend yourself");
        }

        const other = await this.prisma.user.findUnique({ where: { id: receiver } });
        if (!other || !other.isActive) {
          throw new NotFoundException("User not found");
        }

        const existing = await this.prisma.friendship.findFirst({
          where: {
            OR: [
              { senderId: me, receiverId: receiver },
              { senderId: receiver, receiverId: me },
            ],
          },
        });
        if (existing)
          throw new BadRequestException(existing.status === "ACCEPTED" ? "You are already friends" : "A request is already pending");

        let fs;
        try
        {
          fs = await this.prisma.friendship.create({
          data: {
              senderId: me,
              receiverId: receiver,
              pairKey: [me, receiver].sort().join(':'),
              status: "PENDING"
          },
          include: {
              sender: {
                  include: {
                      profile: {
                          select: {
                              userName: true,
                              firstName: true,
                              lastName: true,
                              avatarUrl: true
                          }
                      }
                  }
              }
          }
        })
        }
        catch(error)
        {
          if(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
            throw new BadRequestException("A request is already pending");
          throw error;
        }
        await this.notif.createNotif({userId: receiver,actorId: me,type: NotificationType.FRIEND_REQUEST,
          title: 'New friend request',message: `${fs.sender.profile!.userName} sent you a friend request`})

        return {
            friendshipId: fs.id,
            userId: fs.senderId,
            userName: fs.sender.profile?.userName,
            firstName: fs.sender.profile?.firstName,
            lastName: fs.sender.profile?.lastName,
            avatarUrl: fs.sender.profile?.avatarUrl,
            createdAt: fs.createdAt.toISOString()
          }
    }


    async acceptRequest(me:string,friendshipId:string){
      const fs = await this.prisma.friendship.findUnique({
        where:{id:friendshipId}
      })
      if(!fs || fs.receiverId !== me)
        throw new NotFoundException("Request not found")
      if(fs.status !== "PENDING")
        throw new BadRequestException("Request already handled")

      const sd = await this.prisma.user.findUnique({
        where: { id: fs.senderId },
        select: { isActive: true },
      })
      if (!sd?.isActive)
        throw new NotFoundException("Request not found")

      const updated = await this.prisma.friendship.update({
        where:{id:friendshipId,receiverId:me, status:"PENDING"},
        data:{status:"ACCEPTED"},
        include: {
          sender: {
              include: {
                  profile: {
                      select: {
                          userName: true,
                          firstName: true,
                          lastName: true,
                          avatarUrl: true
                      }
                  }
              }
          }
      }
      })

        const sender = {
            friendshipId: updated.id,
            userId: updated.sender.id,
            userName: updated.sender.profile!.userName,
            firstName: updated.sender.profile!.firstName,
            lastName: updated.sender.profile!.lastName,
            avatarUrl: updated.sender.profile!.avatarUrl,
            isOnline: this.presence.isOnline(updated.sender.id)
        };
        const accepter = await this.prisma.profile.findUnique({
          where: { userId: me },
          select: {
            userName: true,
          },
        });

        await this.notif.createNotif({userId: fs.senderId,actorId: me,type: NotificationType.FRIEND_ACCEPTED,
        title: "Friend request accepted",message:`${accepter!.userName} accepted your friend request`,})

        return {
            sender
        };
    }

    async declineRequest(me:string,friendshipId:string){
      const fs = await this.prisma.friendship.findUnique({
        where:{id:friendshipId}
      })
      if(!fs || fs.receiverId !== me)
        throw new NotFoundException("Request not found")
      if(fs.status !== "PENDING")
        throw new BadRequestException("Request already handled")

      await this.prisma.friendship.delete({
        where:{id:friendshipId,receiverId:me, status:"PENDING"}
      })
      return{ok:true}
    }

    async removeFriend(me:string,friendshipId:string){
       const fs = await this.prisma.friendship.findUnique({
        where:{id:friendshipId}
      })
      if(!fs)
        throw new NotFoundException("friendship not found")
      if(fs.senderId !== me && fs.receiverId !==me)
        throw new NotFoundException("this friendship isnt urs")
      if(fs.status !== "ACCEPTED")
        throw new BadRequestException("you are not friends")

      await this.prisma.friendship.delete({
        where:{id:friendshipId}
      })
      return{ok:true}
    }

    async getAcceptedFriendIds(userId: string): Promise<string[]> {
      const friendships = await this.prisma.friendship.findMany({
          where: {
              status: "ACCEPTED",
              OR: [
                  { senderId: userId },
                  { receiverId: userId }
              ]
          },
          select: {
              senderId: true,
              receiverId: true
          }
      });

      return friendships.map(fs =>
          fs.senderId === userId ? fs.receiverId : fs.senderId
      );
    }

    async cancelRequest(me:string,friendshipId:string)
    {
      if (typeof friendshipId !== "string" || !isUUID(friendshipId))
        throw new BadRequestException("Invalid request id");
      const friendship = await this.prisma.friendship.findUnique({
        where:{id:friendshipId,
              status:"PENDING",
              senderId:me
        }
      });
      if(!friendship)
        throw new NotFoundException("request not found");
      await this.prisma.friendship.delete({
        where:{id:friendshipId ,senderId:me, status:"PENDING"}
      })
      await this.prisma.notification.deleteMany({
        where:{userId:friendship.receiverId, actorId:me, type:NotificationType.FRIEND_REQUEST}
      })
      return{ok:true,friendshipId, receiverId: friendship.receiverId}

    }
}


