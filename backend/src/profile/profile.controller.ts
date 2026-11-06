import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';
import {
	Controller, Post, Req,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { extname, join } from 'path';
import { mkdirSync } from 'fs';
import { ProfileService } from './profile.service';


const uploadDirectory = join(process.cwd(), 'uploads', 'avatars');

mkdirSync(uploadDirectory, { recursive: true });



@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {

	constructor(private readonly profileService : ProfileService){}


	@Post('me/avatar')
	@UseInterceptors(
		FileInterceptor('file', {
			storage: diskStorage({
				destination: uploadDirectory,
				filename: (_req, file, callback) => {
					const extension = extname(file.originalname).toLowerCase();
					callback(null, `${randomUUID()}${extension}`);
				},
			}),
			limits: {
				fileSize: 5 * 1024 * 1024,
			},
			fileFilter: (_req, file, callback) => {
				const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
				if (!allowedTypes.includes(file.mimetype)) {
					return callback(
						new BadRequestException('Unsupported file type'), false,
					);
				}

				callback(null, true);
			},
		}),
	)
	uploadAvatar( @UploadedFile() file: Express.Multer.File, @Req() request: AuthenticatedRequest)
	{
		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.profileService.uploadAvatar(request.user!.id, file);
	}

}
