import { FilesService } from './../files/files.service';
import { Body,Controller, Post, Get, Param,ParseUUIDPipe, Query , BadRequestException, UseInterceptors, UploadedFile,Delete, StreamableFile} from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/SendMessageDto.dto';
import { CurrentUser } from '../common/current-user.decorator';
import { createFileInterceptor } from '../files/file-upload.interceptor';


@Controller('conversations')
export class ChatController {
  constructor(private readonly chatService: ChatService,
              private readonly filesService: FilesService) {}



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
   @UseInterceptors(
      createFileInterceptor('private/chatImages',
        ['image/jpeg',
        'image/png',
        'image/webp'],)
      )
  update_messages(@CurrentUser() me: string, @Param('id',ParseUUIDPipe) id:string,@Body() dto: SendMessageDto, @UploadedFile() file? : Express.Multer.File)
  {
    return this.chatService.sendMsg(me,id,dto.content,file);
  }

  @Post('/:id/icon')
  @UseInterceptors(
      createFileInterceptor('public/groupsIcons',
        ['image/jpeg',
        'image/png',
        'image/webp'],)
      )
  uploadGroupIcon(@CurrentUser() me: string, @Param('id',ParseUUIDPipe) id:string, @UploadedFile() file? : Express.Multer.File)
  {
     if (!file)
      {
        throw new BadRequestException('Please select an image');
      }
      return this.chatService.uploadGroupIcon(me, id , file);
    }

  @Delete('/:id/icon')
  removeGroupIcon(@CurrentUser() me: string, @Param('id',ParseUUIDPipe) id:string)
  {
    return this.chatService.removeGroupIcon(me, id);
  }

  @Delete('/:id/messages/:messageId/files/:fileId')
  removeMessageFile(@CurrentUser() me: string, @Param('id',ParseUUIDPipe) id:string,
    @Param('messageId', ParseUUIDPipe) msgId : string, @Param('fileId', ParseUUIDPipe) fileId : string)
    {

      return this.chatService.removeMessageFile(me, id, msgId,fileId);
    }

    @Get('/:id/messages/:messageId/files/:fileId')
      async getMessageFile(@CurrentUser() me: string, @Param('id',ParseUUIDPipe) id:string,
        @Param('messageId', ParseUUIDPipe) msgId : string, @Param('fileId', ParseUUIDPipe) fileId : string) : Promise<StreamableFile>
    {

      const file = await this.chatService.getMessageFile(me, id, msgId,fileId);

      return this.filesService.streamFile(file.storagePath, file.mimeType);
    }

}







