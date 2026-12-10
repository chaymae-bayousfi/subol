import { Controller, Get, Patch, Param, Body, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { RbacService } from './rbac.service';
import { RbacChangeRoleDto } from './dto/rbac-change-role.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';
import { RbacPermissions } from '../rbac/decorators/rbac-permissions.decorator';
import { PERMISSIONS } from '../rbac/dto/rbac-permissions.constants';

@Controller('admin/rbac')
@UseGuards(JwtAuthGuard, AdminGuard)
export class RbacController {
    constructor(private readonly rbacService: RbacService) {}

    @Patch('users/:userId')
    @RbacPermissions(PERMISSIONS.USERS_EDIT)
    changeUserRole( @Param('userId', ParseUUIDPipe) userId: string, @Body() data: RbacChangeRoleDto) {
        return this.rbacService.changeUserRole(userId, data);
    }
}
