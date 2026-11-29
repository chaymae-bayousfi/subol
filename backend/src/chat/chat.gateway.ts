import { SubscribeMessage, WebSocketGateway, WebSocketServer,OnGatewayConnection,OnGatewayDisconnect, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server,Socket} from 'socket.io';
import { ChatService } from './chat.service';
import { JwtService } from '@nestjs/jwt';





interface PayloadMsg{
  conversationId:string,
  content:string
}

// @WebSocketGateway({cors: {
//     origin: 'http://localhost:2000',
//     methods: ['GET', 'POST'],
//   },})


@WebSocketGateway({
  cors: {
    origin: 'http://localhost:2000',
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
})

export class ChatGateway{

  constructor(private readonly chatService: ChatService){}

  @WebSocketServer()
  server:Server



  @SubscribeMessage("message:send")
  async handeleSendMessage(@ConnectedSocket() client:Socket,@MessageBody() payload:PayloadMsg)
  {
    try
    {
      const senderId = client.data.userId
      if(!senderId)
      {
        return{ok:false, error:'Unauthorized'}
      }

      if(!payload || typeof payload.content !== 'string' || typeof payload.conversationId !== 'string' || !payload.content.trim())
      {
        return{ok: false,error:'Invalid message data'}
      }



      const msg = await this.chatService.sendMsg(senderId,payload.conversationId,payload.content.trim())

      const members_ids = await this.chatService.getMemberIds(payload.conversationId)

      for(const memberId of members_ids)
      {
        this.server.to(`user:${memberId}`).emit('message:new',{conversationId: payload.conversationId,message:msg})
      }


      return {ok:true, msg}


    }
    catch(error)
    {
      console.error('Error: sending a msg',error)
      return{ok:false,error: error instanceof Error ? error.message : "Sending msg failed"}
    }
  }

  @SubscribeMessage("conversation:mark-read")
  async handleMarkConvRead(@ConnectedSocket() client:Socket,@MessageBody() conversationId: string)
  {

    try
    {
      const userid = client.data.userId
      if(!userid)
      {
        return{ok:false, error:'Unauthorized'}
      }

      await this.chatService.MarkConvAsRead(userid,conversationId)
      this.server.to(`user:${userid}`).emit('conversation:read',conversationId)

      return {ok:true}
    }
    catch (error)
    {
      console.error('Error: marking conversation as read',error)
      return{ok:false,error: error instanceof Error ? error.message : "Failed to mark conversation as read"}
    }

  }



}



