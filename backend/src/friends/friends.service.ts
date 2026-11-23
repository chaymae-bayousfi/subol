import { BadRequestException, Injectable, NotFoundException,ForbiddenException} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { PresenceUserService } from "../PresenceUser/presence-user/presence-user.service";


@Injectable()
export class FriendsService {
    constructor(private readonly prisma:PrismaService,private readonly presence:PresenceUserService){}

    async list_friends_acc(me:string){
        const rows = await this.prisma.friendship.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [{ senderId: me }, { receiverId: me }],
      },
      include: {
        sender: { include: { profile: true } },
        receiver: { include: { profile: true } },
      },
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

    async listPendingRequests(me:string){
        const rows = await this.prisma.friendship.findMany({
            where:{receiverId:me,status:"PENDING"},
            include:{
                sender: {include:{profile: true}}
            }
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

    async listSuggestions(me:string){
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
            }
        },
        include: {
            profile: true
        }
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
        if (me === receiver) {
          throw new BadRequestException("You can't befriend yourself");
        }

        const other = await this.prisma.user.findUnique({ where: { id: receiver } });
        if (!other) {
          throw new NotFoundException("User not found");
        }

        if (!other) {
        throw new NotFoundException("User not found");
    }

    const fs = await this.prisma.friendship.create({
      data: {
          senderId: me,
          receiverId: receiver,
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

    if (!fs.sender.profile)
    {
        throw new NotFoundException("User profile not found");
    }

    return {
        friendshipId: fs.id,
        fromUserId: fs.senderId,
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

      const updated = await this.prisma.friendship.update({
        where:{id:friendshipId},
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
          },
          receiver: {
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

      if (!updated.sender.profile || !updated.receiver.profile)
      {
        throw new NotFoundException("User profile not found");
      }
        const sender = {
            friendshipId: updated.id,
            userId: updated.sender.id,
            userName: updated.sender.profile.userName,
            firstName: updated.sender.profile.firstName,
            lastName: updated.sender.profile.lastName,
            avatarUrl: updated.sender.profile.avatarUrl,
            isOnline: this.presence.isOnline(updated.sender.id)
        };
        const receiver = {
            friendshipId: updated.id,
            userId: updated.receiver.id,
            userName: updated.receiver.profile.userName,
            firstName: updated.receiver.profile.firstName,
            lastName: updated.receiver.profile.lastName,
            avatarUrl: updated.receiver.profile.avatarUrl,
            isOnline: this.presence.isOnline(updated.receiver.id)
        };

        // Notifications will be added here later

        return {
            friendshipId: updated.id,
            sender,
            receiver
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
        where:{id:friendshipId}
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
        throw new BadRequestException("Not ur friendship")

      await this.prisma.friendship.delete({
        where:{id:friendshipId}
      })
      //i have to add notifications things here also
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

}


