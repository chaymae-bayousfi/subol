import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';
import {
	Controller, Post, Req,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards,
	Delete
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProfileService } from './profile.service';
import { createFileInterceptor } from '../files/file-upload.interceptor';




@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {

	constructor(private readonly profileService : ProfileService){}


	@Post('me/avatar')
	@UseInterceptors(
			createFileInterceptor('public/avatars',
				['image/jpeg',
					'image/png',
					'image/webp',])
	)
	uploadAvatar(@UploadedFile() file: Express.Multer.File, @Req() request: AuthenticatedRequest)
	{
		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.profileService.uploadAvatar(request.user!.id, file);
	}

	@Delete('me/avatar')
	removeAvatar(@Req() request : AuthenticatedRequest)
	{
		return this.profileService.removeAvatar(request.user!.id);
	}

}
