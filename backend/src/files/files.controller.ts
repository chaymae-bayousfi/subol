import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';
import {
	Controller, Param,ParseUUIDPipe, Post, Req, Delete, Patch,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createFileInterceptor } from './file-upload.interceptor';
import { FilesService } from './files.service';



@Controller('files')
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
	addFile(@UploadedFile() file : Express.Multer.File,
	@Req() request: AuthenticatedRequest) {

		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.filesService.uploadFile(request.user!.id , file);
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
	upateFile(@Param('fileId', ParseUUIDPipe) fileId : string,@UploadedFile() file : Express.Multer.File,
		@Req() request: AuthenticatedRequest)
	{
			if (!file)
			{
				throw new BadRequestException('Please select a file');
			}
			return this.filesService.updateFile(fileId, file, request.user!.id);
	}

	@Delete(':fileId')
	removeFile(@Param('fileId', ParseUUIDPipe) fileId : string,@Req() request: AuthenticatedRequest)
	{
		return this.filesService.removeTempFile(fileId, request.user!.id);
	}


}
