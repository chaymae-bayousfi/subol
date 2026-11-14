import { Body, Controller, Post, Get, Param,ParseUUIDPipe, Query } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/SendMessageDto.dto';
import { CurrentUser } from '../common/current-user.decorator';

@Controller('conversations')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  create_conv(@CurrentUser() me: string, @Body() dto: CreateConversationDto) {
    return this.chatService.find_create_Direct(me, dto.userId);
  }
  @Get()
  get_convs(@CurrentUser() me: string) {
    return this.chatService.get_convs(me);
  }
  @Get(':id/messages')
  getMessages(@CurrentUser() me: string, @Param('id',ParseUUIDPipe) id:string, @Query('page')page = '1',@Query('limit')limit = '20')
  {
    return this.chatService.getMessages(me,id,Number(page),Number(limit));
  }
  @Post(':id/messages')
  update_messages(@CurrentUser() me: string, @Param('id',ParseUUIDPipe) id:string,@Body() dto: SendMessageDto)
  {
    return this.chatService.sendMsg(me,id,dto.content);
  }

  // @Post('/:id/icon')
  // uploadeGroupIcon()
}





