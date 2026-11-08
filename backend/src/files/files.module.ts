import { Module } from '@nestjs/common';
import { FilesService } from './files.service';
import { FilesController } from './files.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';


@Module({
  imports : [PrismaModule, AuthModule],
  providers: [FilesService],
  controllers: [FilesController]
})
export class FilesModule {}
