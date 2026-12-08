import { Module } from '@nestjs/common';
import { ActivityController } from './activity.controller';
import { ActivityService } from './activity.service';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports : [PrismaModule, AuthModule],
  controllers: [ActivityController],
  providers: [ActivityService]
})
export class ActivityModule {}
