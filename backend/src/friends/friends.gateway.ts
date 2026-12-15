import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway,WebSocketServer } from '@nestjs/websockets';
import { FriendsService } from './friends.service';
import { Server,Socket} from 'socket.io';
import { HttpException } from '@nestjs/common';







@WebSocketGateway()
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
        return{ok:false,error: error instanceof HttpException ? error.message : "Sending request failed"}
      }
      return{ok:true}
    }

    @SubscribeMessage("cancel_friendship")
    async handleCancel(@ConnectedSocket() client:Socket,@MessageBody() friendshipId:string)
    {
      try
      {
        const senderId = client.data.userId
        if(!senderId)
          return{ok:false, error:'Unauthorized'}
        const result = await this.friendservice.cancelRequest(senderId,friendshipId)
        this.server.to(`user:${result.receiverId}`).emit('request_cancelled',{friendshipId})
      }
      catch(error)
      {
        return{ok:false,error: error instanceof HttpException ? error.message : "Cancelling request failed"}
      }
      return{ok:true}
    }

}

