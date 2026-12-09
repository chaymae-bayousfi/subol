import { Controller, Get, Delete, Param, Patch, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { RbacPermissionsGuard } from '../rbac/guards/rbac-permissions.guard';
import { RbacPermissions } from '../rbac/decorators/rbac-permissions.decorator';
import { PERMISSIONS } from '../rbac/dto/rbac-permissions.constants';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard, RbacPermissionsGuard)
@Controller('admin/users')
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

    @Delete(':id') 
    @RbacPermissions(PERMISSIONS.USER_DELETE)
    removeUser(@Param('id') id: string) {
        return this.usersService.removeUser(id);
    }

    @Patch(':id') 
    @RbacPermissions(PERMISSIONS.USER_BAN)
    isActive(@Param('id') id: string) {
        return this.usersService.isActive(id);
    }
}
