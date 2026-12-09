import { Module } from '@nestjs/common';
import { PostCommentsService } from './post-comments.service';
import { PostCommentsController } from './post-comments.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports :[PrismaModule, AuthModule, NotificationsModule],
  providers: [PostCommentsService],
  controllers: [PostCommentsController]
})
export class PostCommentsModule {}
