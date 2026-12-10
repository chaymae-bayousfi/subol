import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';
import {
	Controller, Post, Get, Req,
	UseInterceptors, UploadedFile, BadRequestException, UseGuards,
	Delete,
	Patch,
	Body,
	Param,
	ParseUUIDPipe
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProfileService } from './profile.service';
import { createFileInterceptor } from '../files/file-upload.interceptor';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { RbacPermissionsGuard } from '../rbac/guards/rbac-permissions.guard';
import { RbacPermissions } from '../rbac/decorators/rbac-permissions.decorator';
import { PERMISSIONS } from '../rbac/dto/rbac-permissions.constants';


@Controller(['profile', 'admin/updateUser'])
@UseGuards(JwtAuthGuard, RbacPermissionsGuard)
export class ProfileController {

	constructor(private readonly profileService : ProfileService
	){}

	@Get('me')
	async getMe(@Req() request: AuthenticatedRequest){
		return this.profileService.getMe(request.user.id);
	}

	@Patch('me')
	updateMe(@Req() request: AuthenticatedRequest, @Body() dto: UpdateProfileDto){
		return this.profileService.updateMe(request.user.id, dto);
	}

	@Get(':userId')
	getUserProfile(@Param('userId', ParseUUIDPipe) userId: string,
				@Req() req: AuthenticatedRequest,
	){
		return this.profileService.getUserProfile(userId, req.user.id);
	}
	
	@Get(':userId/stats')
	getUserProfileStats(@Param('userId', ParseUUIDPipe) userId: string,
						@Req() req: AuthenticatedRequest,
	){
		return this.profileService.getUserProfileStats(userId, req.user.id);
	}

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


	@Patch(':id')
    @RbacPermissions(PERMISSIONS.USERS_EDIT_REGULAR)
	updateUser(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProfileDto){
		return this.profileService.updateMe(id, dto);
	}

	@Post('avatar/:id')
	@UseInterceptors(
			createFileInterceptor('public/avatars',
				['image/jpeg',
					'image/png',
					'image/webp',])
	)
    @RbacPermissions(PERMISSIONS.USERS_EDIT_REGULAR)
	updateAvatar(@UploadedFile() file: Express.Multer.File, @Param('id', ParseUUIDPipe) id: string)
	{
		if (!file)
		{
			throw new BadRequestException('Please select a file');
		}
		return this.profileService.uploadAvatar(id, file);
	}

	@Delete('avatar/:id')
    @RbacPermissions(PERMISSIONS.USERS_EDIT_REGULAR)
	updateremoveAvatar(@Param('id', ParseUUIDPipe) id: string)
	{
		return this.profileService.removeAvatar(id);
	}
}
