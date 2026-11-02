import { Module } from '@nestjs/common';
import { CommunityMemberController } from './community-member.controller';
import { CommunityMemberService } from './community-member.service';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';



@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [CommunityMemberController],
  providers: [CommunityMemberService]
})
export class CommunityMemberModule {}
