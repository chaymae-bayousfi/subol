import { Module } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { DashboardModule } from '../dashboard/dashboard.module';
import { PresenceUserModule } from '../PresenceUser/presence-user/presence-user.module';
import { StorageModule } from '../storage/storage.module';


@Module({
  imports : [PrismaModule, AuthModule, DashboardModule, PresenceUserModule, StorageModule],
  providers: [ProfileService],
  controllers: [ProfileController]
})
export class ProfileModule {}
