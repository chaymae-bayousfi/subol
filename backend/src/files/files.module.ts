import { Module } from '@nestjs/common';
import { FilesService } from './files.service';
import { FilesController } from './files.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { PostsService } from '../posts/posts.service';


@Module({
  imports : [PrismaModule, AuthModule, PostsService],
  providers: [FilesService],
  controllers: [FilesController],
  exports : [FilesService],
})
export class FilesModule {}
