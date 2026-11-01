import { Module } from '@nestjs/common';
import { CommunityMemberController } from './community-member.controller';
import { CommunityMemberService } from './community-member.service';

@Module({
  controllers: [CommunityMemberController],
  providers: [CommunityMemberService]
})
export class CommunityMemberModule {}
