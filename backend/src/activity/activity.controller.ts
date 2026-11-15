import { ActivityService } from './activity.service';

import {
	Controller, Post, Req,Param,Delete,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createFileInterceptor } from '../files/file-upload.interceptor';


@Controller('activity')
@UseGuards(JwtAuthGuard) // add the admin guard here
export class ActivityController {

	constructor (private readonly activityService : ActivityService) {}


	@Post('/:activityId/image')
	@UseInterceptors(
		createFileInterceptor('public/activities',
			['image/jpeg',
			'image/png',
			'image/webp',])
		)
	uploadimage(@Param('activityId') activityId : string,@UploadedFile() file: Express.Multer.File)
	{
		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.activityService.uploadimage(activityId, file);
	}
	@Delete(':activityId/icon')
		removeCover(@Param('activityId') activityId : string)
			{
				return this.activityService.removeImage(activityId);
			}
}
