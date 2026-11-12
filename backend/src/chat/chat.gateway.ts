import { SubscribeMessage, WebSocketGateway, WebSocketServer,OnGatewayConnection,OnGatewayDisconnect } from '@nestjs/websockets';
import { Server,Socket} from 'socket.io';
import { ChatService } from './chat.service';
import { JwtService } from '@nestjs/jwt';




@WebSocketGateway()
export class ChatGateway implements OnGatewayConnection,OnGatewayDisconnect{

  constructor(private readonly chatService: ChatService,private readonly jwt: JwtService){}
  
  @WebSocketServer()
  server:Server

  @SubscribeMessage('message')
  handleMessage(client: any, payload: any): string {
    return 'Hello world!';
  }

  async handleConnection(client:Socket)
  {
    const token = client.handshake.auth?.token

    try
    {
        const payload = await this.jwt.verifyAsync<{sub: string}>(token)
        client.data.userId = payload.sub
        console.log(`connected ${client.id}`)
    }
    catch
    {
      client.disconnect()
    }
  }

  



  handleDisconnect(client:Socket)
  {
    console.log(`disconnected ${client.id}`)
  }
}


