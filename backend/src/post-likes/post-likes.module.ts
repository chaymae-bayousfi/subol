import { Module } from '@nestjs/common';
import { PostLikesService } from './post-likes.service';
import { PostLikesController } from './post-likes.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports : [PrismaModule, AuthModule, NotificationsModule],
  providers: [PostLikesService],
  controllers: [PostLikesController]
})
export class PostLikesModule {}
