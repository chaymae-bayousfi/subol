import { Controller, Get, Patch, Param, Body, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { RbacService } from './rbac.service';
import { RbacChangeRoleDto } from './dto/rbac-change-role.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('rbac')
@UseGuards(JwtAuthGuard, AdminGuard)
export class RbacController {
    constructor(private readonly rbacService: RbacService) {}

    @Get('roles')
    getRoles() {
        return this.rbacService.getAssignableRoles();
    }

    @Patch('users/:userId/role')
    changeUserRole( @Param('userId', ParseUUIDPipe) userId: string, @Body() data: RbacChangeRoleDto) {
        return this.rbacService.changeUserRole(userId, data);
    }
}
