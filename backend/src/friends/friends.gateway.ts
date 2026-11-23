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

    @SubscribeMessage("accept_req")
    async handleAcceptReq(@ConnectedSocket() client:Socket,@MessageBody() friendshipid:string)
    {
      try
      {
        const me = client.data.userId
        if(!me)
        {
          return{ok:false, error:'Unauthorized'}
        }

        const fs = await this.friendservice.acceptRequest(me,friendshipid)
        

        this.server.to(`user:${fs.sender.userId}`).emit('reqest_accepted',fs.receiver)
        this.server.to(`user:${me}`).emit('friend_added',{friendshipId:fs.friendshipId,newFriend:fs.sender})

      }
      catch(error)
      {
        console.error('Error: accepting request',error)
        return{ok:false,error: error instanceof Error ? error.message : "accepting request failed"}
      }
      return{ok:true}
    }

    @SubscribeMessage("decline_req")
    async handleDeclineReq(@ConnectedSocket() client:Socket,@MessageBody() friendshipid:string)
    {
      try
      {
        const me = client.data.userId
        if(!me)
        {
          return{ok:false, error:'Unauthorized'}
        }

        await this.friendservice.declineRequest(me,friendshipid)

        this.server.to(`user:${me}`).emit('req_declined',friendshipid)

        
      }
      catch(error)
      {
        console.error('Error: declining request',error)
        return{ok:false,error: error instanceof Error ? error.message : "declining request failed"}
      }
      return{ok:true}
    }

    @SubscribeMessage("remove_friend")
    async handleRemoveFriend(@ConnectedSocket() client:Socket,@MessageBody() payload:payloadReq)
    {
      try
      {
        const senderId = client.data.userId
        if(!senderId)
        {
          return{ok:false, error:'Unauthorized'}
        }

        
      }
      catch(error)
      {
        console.error('Error: removing friend',error)
        return{ok:false,error: error instanceof Error ? error.message : "removing friend failed"}
      }
      return{ok:true}
    }

    

}

