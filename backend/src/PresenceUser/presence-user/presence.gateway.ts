import { WebSocketGateway, WebSocketServer,OnGatewayConnection,OnGatewayDisconnect } from '@nestjs/websockets';
import { Server,Socket} from 'socket.io';
import { PresenceUserService } from './presence-user.service';
import { FriendsService } from '../../friends/friends.service';
import { PrismaService } from '../../prisma/prisma.service';

@WebSocketGateway()
export class PresenceGateway implements OnGatewayConnection,OnGatewayDisconnect {
  constructor(private readonly presenceService: PresenceUserService,private readonly friendsService: FriendsService,private readonly prisma: PrismaService){}
    
  @WebSocketServer()
  server:Server


  async handleConnection(client:Socket)
    {
      const userId: string = client.data.userId
  
      try
      {
          await client.join(`user:${userId}`)
          

          const [user, friendIds] = await Promise.all([
            this.prisma.user.findUnique({ where: { id: userId }, select: { isActive: true } }),
            this.friendsService.getAcceptedFriendIds(userId),
            ]);
        
          if (!client.connected)
          {
            return;
          }

           if (!user?.isActive)
          {
            client.disconnect();
            return;
          }
            
          const becameOnline = this.presenceService.addSocket(userId, client.id);

          if (becameOnline) {
              for (const friendId of friendIds) {
                  this.server.to(`user:${friendId}`).emit("friend:online", {userId:userId});
              }
          }

      }
      catch
      {
        client.disconnect()
      }
    }

    async handleDisconnect(client:Socket)
    {
      try
      {
        const userId = client.data.userId;

        if (!userId)
          return;
        const friendIds = await this.friendsService.getAcceptedFriendIds(userId);


        const becameOffline = this.presenceService.removeSocket(userId, client.id);

        if (becameOffline) {
            for (const friendId of friendIds) {
                this.server.to(`user:${friendId}`).emit("friend:offline", {userId});
            }
        }
      }
      catch
      {
        const userId = client.data.userId;
        if (userId)
          this.presenceService.removeSocket(userId, client.id);
        return;
      }
    }

    disconnectUser(userId: string)
    {
      this.server.in(`user:${userId}`).disconnectSockets();
    }
}


