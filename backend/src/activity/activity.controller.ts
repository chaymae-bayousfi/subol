import { ActivityService } from './activity.service';
import {
	Controller, Get, Patch, Query, Body, Post,Param,Delete,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards, ParseUUIDPipe
} from '@nestjs/common';
 import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { createFileInterceptor } from '../files/file-upload.interceptor';
import { CreateActivityDto } from './dto/create-activity.dto';
import { RbacPermissionsGuard } from '../rbac/guards/rbac-permissions.guard';
import { RbacPermissions } from '../rbac/decorators/rbac-permissions.decorator';
import { PERMISSIONS } from '../rbac/dto/rbac-permissions.constants';
import { UpdateActivityDto } from './dto/update-activity.dto';


@Controller('activities')
 @UseGuards(JwtAuthGuard, RbacPermissionsGuard)

export class ActivityController {

	constructor (private readonly activityService : ActivityService) {}

	@Get()
	getAllActivities(@Query('search') search?: string){
		return this.activityService.getAllActivities(search);
	}

	@Get(':id')
	getActivityById(@Param('id', ParseUUIDPipe) id: string){
		return this.activityService.getActivityById(id);
	}

	@Post()
	@RbacPermissions(PERMISSIONS.ACTIVITIES_CREATE)
	CreateActivity(@Body() dto: CreateActivityDto){
		return this.activityService.createActivity(dto);
	}

	@Patch(':id')
	@RbacPermissions(PERMISSIONS.ACTIVITIES_EDIT)
	UpdateActivity(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateActivityDto){
		return this.activityService.updateActivity(id, dto);
	}
	@Delete(':id')
	@RbacPermissions(PERMISSIONS.ACTIVITIES_DELETE)
	DeleteActivity(@Param('id', ParseUUIDPipe) id: string){
		return this.activityService.deleteActivity(id);
	}
///
	@Post(':activityId/image')
	@RbacPermissions(PERMISSIONS.ACTIVITIES_EDIT)
	@UseInterceptors(
		createFileInterceptor('public/activities',
			['image/jpeg',
			'image/png',
			'image/webp',])
		)
	uploadimage(@Param('activityId', ParseUUIDPipe) activityId : string,@UploadedFile() file: Express.Multer.File)
	{
		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.activityService.uploadimage(activityId, file);
	}
	@Delete(':activityId/icon')
	@RbacPermissions(PERMISSIONS.ACTIVITIES_EDIT)

		removeCover(@Param('activityId', ParseUUIDPipe) activityId : string)
			{
				return this.activityService.removeImage(activityId);
			}
}
