import { SubscribeMessage, WebSocketGateway, WebSocketServer, ConnectedSocket, MessageBody } from '@nestjs/websockets';
import { Server,Socket} from 'socket.io';
import { ChatService } from './chat.service';
import { HttpException } from '@nestjs/common';
import { isUUID } from "class-validator";





interface PayloadMsg{
  conversationId:string,
  content:string
}

@WebSocketGateway()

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

      if(!payload || typeof payload.content !== 'string' || typeof payload.conversationId !== 'string' || !payload.content.trim() || payload.content.length > 2000)
      {
        return{ok: false,error:'Invalid message data'}
      }
      if (typeof payload.conversationId !== "string" || !isUUID(payload.conversationId))
        return { ok: false, error: "Invalid conversation id" };



      const {message: msg,type} = await this.chatService.sendMsg(senderId,payload.conversationId,payload.content.trim())

      const members_ids = await this.chatService.getMemberIds(payload.conversationId)

      for(const memberId of members_ids)
      {
        this.server.to(`user:${memberId}`).emit('message:new',{conversationId: payload.conversationId, type,message:msg})
      }


      return {ok:true, msg}


    }
    catch(error)
    {
      console.error('Error: sending a msg',error)
      return{ok:false,error: error instanceof HttpException ? error.message : "Sending msg failed"}
    }
  }

  @SubscribeMessage("conversation:mark-read")
  async handleMarkConvRead(@ConnectedSocket() client:Socket,@MessageBody() conversationId: string)
  {
    if (typeof conversationId !== "string" || !isUUID(conversationId))
      return { ok: false, error: "Invalid conversation id" };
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
      return{ok:false,error: error instanceof HttpException ? error.message : "Failed to mark conversation as read"}
    }

  }



}




