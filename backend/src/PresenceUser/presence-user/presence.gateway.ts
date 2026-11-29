import { SubscribeMessage, WebSocketGateway, WebSocketServer,OnGatewayConnection,OnGatewayDisconnect, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server,Socket} from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PresenceUserService } from './presence-user.service';
import { FriendsService } from '../../friends/friends.service';



@WebSocketGateway({
  cors: {
    origin: 'http://localhost:2000',
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
})
export class PresenceGateway implements OnGatewayConnection,OnGatewayDisconnect {
  constructor(private readonly presenceService: PresenceUserService,private readonly jwt: JwtService,private readonly friendsService: FriendsService){}

  @WebSocketServer()
  server:Server


  async handleConnection(client:Socket)
    {
      const token = client.handshake.auth?.token
      if(!token)
      {
        client.disconnect()
        return;
      }

      try
      {
          const payload = await this.jwt.verifyAsync<{sub: string}>(token)
          client.data.userId = payload.sub
          console.log(`connected ${client.id}`)
          await client.join(`user:${client.data.userId}`)



          const becameOnline = this.presenceService.addSocket(client.data.userId, client.id);

          if (becameOnline) {
              const friendIds = await this.friendsService.getAcceptedFriendIds(client.data.userId);

              for (const friendId of friendIds) {
                  this.server.to(`user:${friendId}`).emit("friend:online", {userId:client.data.userId});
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
}


