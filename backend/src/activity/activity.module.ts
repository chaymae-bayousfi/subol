import { Module } from '@nestjs/common';
import { ActivityController } from './activity.controller';
import { ActivityService } from './activity.service';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports : [PrismaModule, AuthModule, StorageModule],
  controllers: [ActivityController],
  providers: [ActivityService]
})
export class ActivityModule {}
