import { Module } from '@nestjs/common';
import { RbacService } from './rbac.service';
import { RbacController } from './rbac.controller';
import { RbacPermissionsGuard } from './guards/rbac-permissions.guard';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [ PrismaModule, AuthModule ],
    controllers: [ RbacController ],
    providers: [ RbacService, RbacPermissionsGuard ],
    exports: [ RbacService, RbacPermissionsGuard ]
})
export class RbacModule {}