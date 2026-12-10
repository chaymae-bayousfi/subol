import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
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
        return this.prisma.user.update({
            where: { id: userId },
            data: {
                role: {
                    connect: { id: newRole.id },
                },
            },
            select: {
                id: true,
                email: true,
                role: {
                    select: {
                        name: true,
                    },
                },
            },
        });
    }
}
