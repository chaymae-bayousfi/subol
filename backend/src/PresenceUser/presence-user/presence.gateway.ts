import { SubscribeMessage, WebSocketGateway, WebSocketServer,OnGatewayConnection,OnGatewayDisconnect, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server,Socket} from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PresenceUserService } from './presence-user.service';


@WebSocketGateway()
export class PresenceGateway implements OnGatewayConnection,OnGatewayDisconnect {
  constructor(private readonly presenceService: PresenceUserService,private readonly jwt: JwtService){}
    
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
          this.presenceService.addSocket(client.data.userId,client.id)

      }
      catch
      {
        client.disconnect()
      }
    }

    handleDisconnect(client:Socket)
    {
      const userId = client.data.userId;

      if (!userId)
        return;

      this.presenceService.removeSocket(userId,client.id)
      console.log(`disconnected ${client.id}`)

    }
}


