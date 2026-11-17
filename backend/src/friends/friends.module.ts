import { Module } from '@nestjs/common';
import { FriendsController } from './friends.controller';
import { FriendsService } from './friends.service';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [AuthModule,PrismaModule],
  controllers: [FriendsController],
  providers: [FriendsService]
})
export class FriendsModule {}
