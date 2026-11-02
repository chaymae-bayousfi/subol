import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';
import { CommunityMemberService } from './community-member.service';
import { Controller, Param, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { Post , Req, Get, Patch, Delete} from '@nestjs/common';
import { HandleCommunityRequestDto } from './dto/handle-community-request.dto';

@Controller('/community/:communityId/community-members')
@UseGuards(JwtAuthGuard)
export class CommunityMemberController {

	constructor ( private readonly	communityMemberService : CommunityMemberService) {}


	@Post()
	join(@Param('communityId') communityId : string, @Req() request : AuthenticatedRequest)
	{
		return this.communityMemberService.join(communityId, request.user!.id);
	}

	@Get('requests')
	listRequests(@Param('communityId') communityId: string, @Req() request : AuthenticatedRequest)
	{
		return this.communityMemberService.listRequests(communityId, request.user!.id);
	}

	@Get('members')
	listParticipants(@Param('communityId') communityId : string)
	{
		return this.communityMemberService.listParticipants(communityId);
	}

	@Patch(':userId')
	treatRequests(@Param('communityId') communityId : string, @Param('userId') userId : string,@Req() request : AuthenticatedRequest, @Body () status : HandleCommunityRequestDto)
	{
		return this.communityMemberService.treatRequests(communityId,userId, request.user!.id, status);
	}


	@Delete(':userId')
		removeParticipant(@Param('communityId') communityId : string,@Param('userId') userId: string,  @Req() request : AuthenticatedRequest)
		{
			return this.communityMemberService.removeMembers(communityId, userId, request.user!.id);
		}

}
