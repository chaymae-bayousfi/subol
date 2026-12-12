import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { AuthModule } from '../auth/auth.module';
import { RbacModule } from '../rbac/rbac.module';
import { FriendsModule } from '../friends/friends.module';

@Module({
    imports: [ AuthModule, RbacModule,FriendsModule],
    controllers: [UsersController],
    providers: [UsersService]
})
export class UsersModule {}
