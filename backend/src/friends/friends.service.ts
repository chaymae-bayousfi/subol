import { BadRequestException, Injectable, NotFoundException,ForbiddenException} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { recordUpdateHelper } from "effect/sql/Statement";

@Injectable()
export class FriendsService {
    constructor(private readonly prisma:PrismaService){}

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
        //here i must add the presence of a user(online)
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


    }

    async sendRequest(me:string,receiver:string){
        if (me === receiver) {
          throw new BadRequestException("You can't befriend yourself");
        }

        const other = await this.prisma.user.findUnique({ where: { id: receiver } });
        if (!other) {
          throw new NotFoundException("User not found");
        }

        const fs = await this.prisma.friendship.create({
        data: { senderId: me, receiverId: receiver, status: "PENDING" },
        });

        //add notif l3ibat
        return fs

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
        data:{status:"ACCEPTED"}
      })
      //i have to add notifications things here also
      return updated
    }

    async declineRequest(me:string,friendshipId:string){
      const fs = await this.prisma.friendship.findUnique({
        where:{id:friendshipId}
      })
      if(!fs || fs.receiverId !== me)
        throw new NotFoundException("Request not found")
      if(fs.status !== "PENDING")
        throw new BadRequestException("Request already handled")

      this.prisma.friendship.delete({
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

      this.prisma.friendship.delete({
        where:{id:friendshipId}
      })
      //i have to add notifications things here also
      return{ok:true}
    }
}


