import { Module } from '@nestjs/common';
import { FriendsController } from './friends.controller';
import { FriendsService } from './friends.service';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { PresenceUserModule } from '../PresenceUser/presence-user/presence-user.module';
import { PresenceGateway } from '../PresenceUser/presence-user/presence.gateway';
import { FriendsGateway } from './friends.gateway';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [AuthModule,PrismaModule,PresenceUserModule,NotificationsModule],
  controllers: [FriendsController],
  providers: [FriendsService,PresenceGateway, FriendsGateway],
  exports: [FriendsService]
})
export class FriendsModule {}

