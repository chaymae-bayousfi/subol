import { FilesService } from './../files/files.service';
import { Body,Controller, Req,Post, Get, Param,ParseUUIDPipe, Query , BadRequestException, UseInterceptors, UploadedFile,Delete, StreamableFile} from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { SendMessageDto } from './dto/SendMessageDto.dto';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createFileInterceptor } from '../files/file-upload.interceptor';
import { UseGuards } from '@nestjs/common';



@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService,
			private readonly filesService: FilesService) {}



	@Post()
	create_conv(@Req() request: AuthenticatedRequest, @Body() dto: CreateConversationDto) {
		return this.chatService.find_create_Direct(request.user!.id, dto.userId);
	}
	@Get()
	get_convs(@Req() request: AuthenticatedRequest) {
		return this.chatService.get_convs(request.user!.id);
	}
	@Get(':id/messages')
	getMessages(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id:string, @Query('page')page = '1',@Query('limit')limit = '20')
	{
		return this.chatService.getMessages(request.user!.id,id,Number(page),Number(limit));
	}
	@Post(':id/messages')
	@UseInterceptors(
		createFileInterceptor('private/chatImages',
			['image/jpeg',
			'image/png',
			'image/webp'],)
		)
	update_messages(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id:string,@Body() dto: SendMessageDto, @UploadedFile() file? : Express.Multer.File)
	{
		return this.chatService.sendMsg(request.user!.id,id,dto.content,file);
	}

	@Post('/:id/icon')
	@UseInterceptors(
		createFileInterceptor('public/groupsIcons',
			['image/jpeg',
			'image/png',
			'image/webp'],)
		)
	uploadGroupIcon(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id:string, @UploadedFile() file? : Express.Multer.File)
	{
		if (!file)
		{
			throw new BadRequestException('Please select an image');
		}
		return this.chatService.uploadGroupIcon(request.user!.id, id , file);
		}

	@Delete('/:id/icon')
	removeGroupIcon(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id:string)
	{
		return this.chatService.removeGroupIcon(request.user!.id, id);
	}

	@Delete('/:id/messages/:messageId/files/:fileId')
	removeMessageFile(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id:string,
		@Param('messageId', ParseUUIDPipe) msgId : string, @Param('fileId', ParseUUIDPipe) fileId : string)
		{

		return this.chatService.removeMessageFile(request.user!.id, id, msgId,fileId);
		}

		@Get('/:id/messages/:messageId/files/:fileId')
		async getMessageFile(@Req() request: AuthenticatedRequest, @Param('id',ParseUUIDPipe) id:string,
			@Param('messageId', ParseUUIDPipe) msgId : string, @Param('fileId', ParseUUIDPipe) fileId : string) : Promise<StreamableFile>
		{

		const file = await this.chatService.getMessageFile(request.user!.id, id, msgId,fileId);

		return this.filesService.streamFile(file.storagePath, file.mimeType);
		}

}







