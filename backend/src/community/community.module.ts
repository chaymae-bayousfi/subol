import { Module } from '@nestjs/common';
import { CommunityController } from './community.controller';
import { CommunityService } from './community.service';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [CommunityController],
  providers: [CommunityService]
})
export class CommunityModule {}
