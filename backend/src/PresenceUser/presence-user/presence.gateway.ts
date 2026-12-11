import { WebSocketGateway, WebSocketServer,OnGatewayConnection,OnGatewayDisconnect } from '@nestjs/websockets';
import { Server,Socket} from 'socket.io';
import { PresenceUserService } from './presence-user.service';
import { FriendsService } from '../../friends/friends.service';


@WebSocketGateway()
export class PresenceGateway implements OnGatewayConnection,OnGatewayDisconnect {
  constructor(private readonly presenceService: PresenceUserService,private readonly friendsService: FriendsService){}
    
  @WebSocketServer()
  server:Server


  async handleConnection(client:Socket)
    {
      const userId: string = client.data.userId
  
      try
      {
          console.log(`connected ${client.id}`)
          await client.join(`user:${userId}`)
          


          const becameOnline = this.presenceService.addSocket(userId, client.id);

          if (becameOnline) {
              const friendIds = await this.friendsService.getAcceptedFriendIds(userId);

              for (const friendId of friendIds) {
                  this.server.to(`user:${friendId}`).emit("friend:online", {userId:userId});
              }
          }

      }
      catch(error)
      {
        console.error('Error: handling connection', error)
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

        console.log(`disconnected ${client.id}`)
        const becameOffline = this.presenceService.removeSocket(userId, client.id);

        if (becameOffline) {
            const friendIds = await this.friendsService.getAcceptedFriendIds(userId);

            for (const friendId of friendIds) {
                this.server.to(`user:${friendId}`).emit("friend:offline", {userId});
            }
        }
      }
      catch(error)
      {
        console.error('Error: handling connection', error)
        client.disconnect()
      }
    }

    disconnectUser(userId: string)
    {
      this.server.in(`user:${userId}`).disconnectSockets();
    }
}


