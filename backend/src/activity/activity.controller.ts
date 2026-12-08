import { ActivityService } from './activity.service';

import {
	Controller, Get, Patch, Query, Body, Post, Req,Param,Delete,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards
} from '@nestjs/common';
// import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createFileInterceptor } from '../files/file-upload.interceptor';
import { CreateActivityDto } from './dto/create-activity.dto';
import { AdminGuard } from '../auth/guards/admin.guard';
import { UpdateActivityDto } from './dto/update-activity.dto';


@Controller('activities')
// @UseGuards(JwtAuthGuard)

export class ActivityController {

	constructor (private readonly activityService : ActivityService) {}

	@Get()
	getAllActivities(@Query('search') search?: string){
		return this.activityService.getAllActivities(search);
	}

	@Get(':id')
	getActivityById(@Param('id') id: string){
		return this.activityService.getActivityById(id);
	}

	@Post()
	@UseGuards(AdminGuard)
	CreateActivity(@Body() dto: CreateActivityDto){
		return this.activityService.createActivity(dto);
	}

	@Patch(':id')
	@UseGuards(AdminGuard)
	UpdateActivity(@Param('id') id: string, @Body() dto: UpdateActivityDto){
		return this.activityService.updateActivity(id, dto);
	}
	@Delete(':id')
	@UseGuards(AdminGuard)
	DeleteActivity(@Param('id') id: string){
		return this.activityService.deleteActivity(id);
	}
///
	@Post('/:activityId/image')
	@UseInterceptors(
		createFileInterceptor('activities',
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
