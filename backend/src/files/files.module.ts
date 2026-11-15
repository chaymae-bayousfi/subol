import { Module } from '@nestjs/common';
import { FilesService } from './files.service';
import { FilesController } from './files.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { PostsService } from '../posts/posts.service';
import { PostsModule } from '../posts/posts.module';


@Module({
  imports : [PrismaModule, AuthModule, PostsModule],
  providers: [FilesService],
  controllers: [FilesController],
  exports : [FilesService],
})
export class FilesModule {}
