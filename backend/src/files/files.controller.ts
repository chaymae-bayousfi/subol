import { FilesService } from './files.service';
import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';
import {
	Controller, Param, Post, Req, Body, Delete, Patch,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createFileInterceptor } from './file-upload.interceptor';
import { file } from 'effect/http/HttpBody';




@Controller('posts/:postId/files')
@UseGuards(JwtAuthGuard)
export class FilesController {

	constructor(private readonly filesService: FilesService) { }


	@Post()
	@UseInterceptors(
		createFileInterceptor('posts',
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
		createFileInterceptor('posts',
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

}
