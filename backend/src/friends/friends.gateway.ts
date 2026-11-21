import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway,WebSocketServer } from '@nestjs/websockets';
import { FriendsService } from './friends.service';
import { Server,Socket} from 'socket.io';




interface payloadReq{
  receiverId:string,
}


@WebSocketGateway()
export class FriendsGateway {

  constructor(private readonly friendservice: FriendsService){}
  @WebSocketServer()
    server:Server
  
    @SubscribeMessage("request_friendship")
    async handleRequest(@ConnectedSocket() client:Socket,@MessageBody() payload:payloadReq)
    {
      try
      {
        const senderId = client.data.userId
        if(!senderId)
        {
          return{ok:false, error:'Unauthorized'}
        }
        await this.friendservice.sendRequest(senderId,payload.receiverId)
        this.server.to(`user:${payload.receiverId}`).emit('request_received',senderId)
        this.server.to(`user:${senderId}`).emit('request_sent',{receiverId:payload.receiverId})

      }
      catch(error)
      {
        console.error('Error: sending a request',error)
        return{ok:false,error: error instanceof Error ? error.message : "Sending request failed"}
      }
      return{ok:true}
    }

    

}

