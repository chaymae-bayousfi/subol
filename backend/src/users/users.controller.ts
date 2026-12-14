import { Controller, Get, Post, Query, Body, Delete, UseInterceptors, UploadedFile, BadRequestException, Param, Patch, ParseUUIDPipe, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { RbacPermissionsGuard } from '../rbac/guards/rbac-permissions.guard';
import { RbacPermissions } from '../rbac/decorators/rbac-permissions.decorator';
import { PERMISSIONS } from '../rbac/dto/rbac-permissions.constants';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { createFileInterceptor } from '../files/file-upload.interceptor';
import { UpdateProfileDto } from '../profile/dto/update-profile.dto';
import {SetActiveDto} from './dto/set-active.dto'
@UseGuards(JwtAuthGuard, RbacPermissionsGuard)
@Controller(['admin/users', 'users'])
export class UsersController {
    constructor(private usersService: UsersService) {}

    @Get('getstats')
    @RbacPermissions(PERMISSIONS.ANALYTICS_VIEW)
    getstats(){
        return this.usersService.getstats();
    }

    @Get('usermanagementstats')
    @RbacPermissions(PERMISSIONS.ANALYTICS_VIEW)
    usermanagementstats(){
        return this.usersService.userManagementstats();
    }

    @Get('profilecontent')
    @RbacPermissions(PERMISSIONS.USERS_VIEW)
    profilecontent(){
        return this.usersService.profilecontent();
    }

    @Get('usersProfiles')
    usersProfiles(@Query('search') search?: string,){
        return this.usersService.usersProfiles(search);
    }

    @Delete(':id') 
    @RbacPermissions(PERMISSIONS.USER_DELETE)
    removeUser(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
        return this.usersService.removeUser(id, req.user.id);
    }

    @Patch(':id') 
    @RbacPermissions(PERMISSIONS.USER_BAN)
    isActive(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SetActiveDto, @Req() req: AuthenticatedRequest) {
        return this.usersService.isActive(id, req.user.id, dto.isActive);
    }

    @Patch('updateUser/:id')
    @RbacPermissions(PERMISSIONS.USERS_EDIT_REGULAR)
    updateUser(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateProfileDto){
        return this.usersService.updateUser(id, dto);
    }

    @Post('updateUser/avatar/:id')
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
        return this.usersService.uploadAvatar(id, file);
    }

    @Delete('updateUser/avatar/:id')
    @RbacPermissions(PERMISSIONS.USERS_EDIT_REGULAR)
    updateremoveAvatar(@Param('id', ParseUUIDPipe) id: string)
    {
        return this.usersService.removeAvatar(id);
    }
}
