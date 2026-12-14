import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports : [PrismaModule, AuthModule, NotificationsModule, StorageModule],
  controllers: [PostsController],
  providers: [PostsService],
  exports : [PostsService]
})
export class PostsModule {}
