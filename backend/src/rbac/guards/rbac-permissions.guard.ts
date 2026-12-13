import { CanActivate, ExecutionContext, Injectable, ForbiddenException, UnauthorizedException} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthenticatedRequest } from '../../auth/authenticated-request.interface';
import { RBAC_PERMISSIONS_KEY } from '../decorators/rbac-permissions.decorator';
import {RbacRole, role_permissions } from '../dto/rbac-role-permissions';
import { PERMISSIONS } from '../dto/rbac-permissions.constants';

@Injectable()
export class RbacPermissionsGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly prisma: PrismaService,
    ) {}
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
            RBAC_PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);
        if (!requiredPermissions || requiredPermissions.length === 0) {
            return true;
        }
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const userId = request.user?.id;
        if (!userId) {
            throw new UnauthorizedException('User not authenticated');
        }
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                isActive: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        if (!user || !user.isActive) {
            throw new UnauthorizedException('User not found or inactive');
        }
        const role = user.role.name;
        if (!(role in role_permissions)) {
            throw new ForbiddenException('Invalid role');
        }
        const rolePermissions = role_permissions[role as RbacRole];
        if (!rolePermissions) {
            throw new ForbiddenException('Invalid role');
        }
        const hasPermission = requiredPermissions.every(permission => rolePermissions.includes(permission));
        if (!hasPermission) {
            throw new ForbiddenException('Insufficient permissions');
        }
        const targetId = (request.params as { id?: string })?.id;
        if (requiredPermissions.includes(PERMISSIONS.USERS_EDIT_REGULAR) && targetId && userId !== targetId) {
            const targetUser = await this.prisma.user.findUnique({where: { id: targetId }, select: { role: { select: { name: true } } }});
            const targetRole = targetUser?.role?.name.toUpperCase();
            if (role.toUpperCase() === 'MODERATOR' && (targetRole === 'ADMIN' || targetRole === 'MODERATOR')) {
                throw new ForbiddenException('Moderators cannot edit admin or other moderator profiles');
            }
        }
        if (requiredPermissions.includes(PERMISSIONS.USER_BAN) && targetId && userId !== targetId) {
            const targetUser = await this.prisma.user.findUnique({where: { id: targetId }, select: { role: { select: { name: true } } }});
            const targetRole = targetUser?.role?.name.toUpperCase();
            if (role.toUpperCase() === 'MODERATOR' && (targetRole === 'MODERATOR' || targetRole === 'ADMIN')) {
                throw new ForbiddenException('Moderators cannot ban other moderators or admins');
            }
        }
        if (requiredPermissions.includes(PERMISSIONS.USER_BAN) || requiredPermissions.includes(PERMISSIONS.USER_DELETE)) {
            const targetUser = await this.prisma.user.findUnique({where: { id: targetId }, select: { role: { select: { name: true } } }});
            const targetRole = targetUser?.role?.name.toUpperCase();
            if ((role.toUpperCase() === 'MODERATOR' || role.toUpperCase() === 'ADMIN') && targetRole === 'ADMIN') {
                throw new ForbiddenException('Admins cannot be banned or deleted.');
            }
        }
        return true;
    }
}
