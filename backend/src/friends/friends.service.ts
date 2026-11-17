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
        
    }
    async acceptRequest(me:string,id:string){

    }
    async declineRequest(me:string,id:string){

    }
    async removeFriend(me:string,id:string){

    }
}


