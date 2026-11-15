import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';
import {
	Controller, Param, Post, Req, Body, Delete, Patch, Get,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards,
	StreamableFile,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createFileInterceptor } from './file-upload.interceptor';
import { FilesService } from './files.service';



@Controller('posts/:postId/files')
@UseGuards(JwtAuthGuard)
export class FilesController {

	constructor(private readonly filesService: FilesService) { }


	@Post()
	@UseInterceptors(
		createFileInterceptor('private/posts',
			['image/jpeg',
			'image/png',
			'image/webp',
			'application/pdf',
			'text/plain',]),
		)
	addFile(@Param('postId') postId: string,@UploadedFile() file : Express.Multer.File,
	@Req() request: AuthenticatedRequest) {

		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.filesService.uploadFile(postId ,request.user!.id , file);
	}

	@Patch(':fileId')
	@UseInterceptors(
		createFileInterceptor('private/posts',
			['image/jpeg',
			'image/png',
			'image/webp',
			'application/pdf',
			 'text/plain',])
		)
	upateFile(@Param('fileId') fileId : string, @Param('postId') postId: string,@UploadedFile() file : Express.Multer.File,
		@Req() request: AuthenticatedRequest)
	{
			if (!file)
			{
				throw new BadRequestException('Please select a file');
			}
			return this.filesService.updateFile(postId, fileId, file, request.user!.id);
	}

	@Delete(':fileId')
	removeFile(@Param('fileId') fileId : string, @Param('postId') postId: string,@Req() request: AuthenticatedRequest)
	{
		return this.filesService.removeFileOfPost(fileId, postId, request.user!.id);
	}

	@Get(':fileId')
	async getFile(@Param('postId') postId : string, @Param('fileId') fileId: string, @Req() request : AuthenticatedRequest):Promise<StreamableFile>
	{
		const file = await this.filesService.getPostFile(postId, fileId, request.user!.id);

		return this.filesService.streamFile(file.storagePath, file.mimeType);
	}

}
