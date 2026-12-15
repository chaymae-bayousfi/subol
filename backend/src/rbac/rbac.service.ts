import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RbacChangeRoleDto } from './dto/rbac-change-role.dto';

@Injectable()
export class RbacService {
    constructor(private readonly prisma: PrismaService) {}
    async changeUserRole(userId: string, data: RbacChangeRoleDto) {
        const targetUser = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                isActive: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
        if (!targetUser) {
            throw new NotFoundException('User not found');
        }
        if (targetUser.role.name === 'ADMIN') {
            throw new ForbiddenException('The ADMIN role cannot be changed');
        }
        if(targetUser.isActive === false){
            throw new ForbiddenException("Can't change the role of a BANNED user");
        }
        const newRole = await this.prisma.role.findUnique({
            where: {
                name: data.role,
            },
        });
        if (!newRole) {
            throw new NotFoundException('Role not found');
        }
        const adminRole = await this.prisma.role.findUnique({ where: { name: 'ADMIN' }, select: { id: true } });
        const { count } = await this.prisma.user.updateMany({
            where: { id: userId, isActive: true, ...(adminRole ? { roleId: { not: adminRole.id } } : {}) },
            data: { roleId: newRole.id },
        });
        if (count === 0) {
            throw new ForbiddenException("Can't change the role of a banned user or an admin");
        }
        return this.prisma.user.findUniqueOrThrow({
            where: { id: userId },
            select: { id: true, email: true, role: { select: { name: true } } },
        });
    }
}
