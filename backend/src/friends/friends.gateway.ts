import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway,WebSocketServer } from '@nestjs/websockets';
import { FriendsService } from './friends.service';
import { Server,Socket} from 'socket.io';








@WebSocketGateway({
  cors: {
    origin: 'http://localhost:2000',
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
})
export class FriendsGateway {

  constructor(private readonly friendservice: FriendsService){}
  @WebSocketServer()
    server:Server

    @SubscribeMessage("request_friendship")
    async handleRequest(@ConnectedSocket() client:Socket,@MessageBody() receiverId:string)
    {
      try
      {
        const senderId = client.data.userId
        if(!senderId)
        {
          return{ok:false, error:'Unauthorized'}
        }
        const newRequest = await this.friendservice.sendRequest(senderId,receiverId)
        this.server.to(`user:${receiverId}`).emit('request_received',newRequest)
        this.server.to(`user:${senderId}`).emit('request_sent',{receiverId:receiverId})

      }
      catch(error)
      {
        console.error('Error: sending a request',error)
        return{ok:false,error: error instanceof Error ? error.message : "Sending request failed"}
      }
      return{ok:true}
    }

}

