import { Body, Controller, Post, Get, Param,ParseUUIDPipe, Query,UseGuards,Req } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/SendMessageDto.dto';
import { CurrentUser } from '../common/current-user.decorator';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';


@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  create_conv(@Req() request: AuthenticatedRequest, @Body() dto: CreateConversationDto) {
    return this.chatService.find_create_Direct(request.user?.id!, dto.userId);
  }
  @Get()
  get_convs(@Req() request: AuthenticatedRequest) {
    return this.chatService.get_convs(request.user?.id!);
  }
  @Get(':id/messages')
  getMessages(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id:string, @Query('page')page = '1',@Query('limit')limit = '20')
  {
    return this.chatService.getMessages(request.user?.id!,id,Number(page),Number(limit));
  }
  @Post(':id/messages')
  update_messages(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id:string,@Body() dto: SendMessageDto)
  {
    return this.chatService.sendMsg(request.user?.id!,id,dto.content);
  }
}





