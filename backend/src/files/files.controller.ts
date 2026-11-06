import { FilesService } from './files.service';
import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';
import {
	Controller, Param, Post, Req, Body, Delete, Patch,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { extname, join } from 'path';
import { mkdirSync } from 'fs';


const uploadDirectory = join(process.cwd(), 'uploads', 'posts');

mkdirSync(uploadDirectory, {recursive: true});



@Controller('posts/:postId/files')
@UseGuards(JwtAuthGuard)
export class FilesController {

	constructor(private readonly filesService: FilesService) { }


	@Post()
	@UseInterceptors(
		FileInterceptor('file', {
			storage: diskStorage({
				destination : uploadDirectory,
				filename : (_req, file, callback) => {
					const extension = extname(file.originalname).toLowerCase();
					callback(null, `${randomUUID()}${extension}`);
				},
			}),
			limits : {
				fileSize: 5 * 1024 * 1024,
			},
			fileFilter: (_req, file, callback) => {
				const allowedTypes = ['image/jpeg', 'image/png', 'image/webp',
										'application/pdf', 'text/plain'];
				if (!allowedTypes.includes(file.mimetype)) {
					return callback(
						new BadRequestException('Unsupported file type'), false,
					);
				}

				callback(null, true);
			},
		}),
	)
	addFile(@Param('postId') postId: string,@UploadedFile() file : Express.Multer.File,
	 @Req() request: AuthenticatedRequest) {

		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.filesService.uploadFile(postId ,request.user!.id , file);
	}

}
