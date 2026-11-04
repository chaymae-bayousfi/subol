import { Module } from '@nestjs/common';
import { PostLikesService } from './post-likes.service';
import { PostLikesController } from './post-likes.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports : [PrismaModule, AuthModule],
  providers: [PostLikesService],
  controllers: [PostLikesController]
})
export class PostLikesModule {}
