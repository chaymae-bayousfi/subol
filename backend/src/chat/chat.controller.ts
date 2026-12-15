import { Body, Controller, Post, Get, Param,ParseUUIDPipe, Query,UseGuards,Req } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SkipQueryDto } from '../common/dto/skip-query.dto';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  create_conv(@Req() request: AuthenticatedRequest, @Body() dto: CreateConversationDto) {
    return this.chatService.find_create_Direct(request.user.id, dto.userId);
  }
  @Get()
  get_convs(@Req() request: AuthenticatedRequest,@Query() query: SkipQueryDto) {
    return this.chatService.get_convs(request.user.id,query.skip);
  }
  @Get(':id/messages')
  getMessages(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id:string, @Query() query: SkipQueryDto)
  {
    return this.chatService.getMessages(request.user.id,id,query.skip);
  }
  @Get('groups')
  get_group_convs(@Req() request: AuthenticatedRequest, @Query() query: SkipQueryDto) {
    return this.chatService.get_group_convs(request.user.id, query.skip);
  }
  @Get('unread')
  async unread(@Req() request: AuthenticatedRequest) {
  return { hasUnread: await this.chatService.hasUnread(request.user.id) };
}
}





