import { CanActivate, ExecutionContext, Injectable, ForbiddenException, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import type { AuthenticatedRequest } from '../authenticated-request.interface';

@Injectable()
export class AdminGuard implements CanActivate {
   constructor(private readonly prisma: PrismaService){}
    async canActivate(context: ExecutionContext): Promise<boolean> {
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
       if (user.role.name !== 'ADMIN') {
           throw new ForbiddenException('Only admins can perform this action');
       }
       return true;
    }
}
