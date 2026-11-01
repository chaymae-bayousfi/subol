import { Injectable, NotFoundException, BadRequestException, ConflictException ,ForbiddenException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CommunityRequestStatus } from '../generated/prisma/enums';
import { HandleCommunityRequestDto } from './dto/handle-community-request.dto';

@Injectable()
export class CommunityMemberService {
	constructor(private readonly prisma : PrismaService) {}


	private async findCommunity(communityId : string) {

		const community = await this.prisma.community.findUnique(
			{
				where: {id : communityId}},
			);

		if (!community)
		{
			throw new NotFoundException('Community not found');
		}

		return community;
	}

	async join( communityId : string, requesterId : string)
	{

		const community =  await this.findCommunity(communityId);

		if (community.creatorId === requesterId)
		{
			throw new BadRequestException('The creator of the community can not request to join its own trip');
		}

		const existing = await this.prisma.communityMember.findUnique(
			{
				where : {
					userId_communityId : {
						communityId,
						userId : requesterId},
				},
			},
		);

		if (existing)
		{
			throw new ConflictException('You already have a request for this trip ');
		}
		const  request = await this.prisma.communityMember.create({
			data : {
				communityId : communityId,
				userId : requesterId,
				status : CommunityRequestStatus.PENDING,
				requestedAt: new Date(),
			},
		});

		return ({
			message : "Join Request submitted successfully",
			request,
		});
	}


	async listRequests(communityId: string, requesterId: string)
	{
		const community =  await this.findCommunity(communityId);

		if (community.creatorId !== requesterId)
		{
			throw new ForbiddenException('Only the trip owner can view the list of requests');

		}

		return this.prisma.communityMember.findMany({
			where : {
				communityId : communityId,
				status : CommunityRequestStatus.PENDING,
			},
			select : {
				userId :  true,
				status : true,
				requestedAt : true,
				user : {
					select : {
						id : true,
						profile : {
							select:{
								userName : true,
								avatarUrl: true,
							},
						},
					},
				},
			},
		});
	}

	async listParticipants(communityId : string)
	{
		await this.findCommunity(communityId);

		return this.prisma.communityMember.findMany({
			where : {
				communityId : communityId,
				status : CommunityRequestStatus.ACCEPTED,
			},
			select : {
				userId :  true,
				status : true,
				requestedAt : true,
				user : {
					select : {
						id : true,
						profile : {
							select:{
								userName : true,
								avatarUrl: true,
							},
						},
					},
				},
			},
		});
	}


	async treatRequests(communityId : string , userId :string,requesterId : string, data : HandleCommunityRequestDto)
	{
		const community =  await this.findCommunity(communityId);

		if (community.creatorId !== requesterId)
		{
			throw new ForbiddenException('Only the Community owner can trait requests');
		}

		if (data.status !== CommunityRequestStatus.ACCEPTED && data.status !== CommunityRequestStatus.REJECTED)
		{
			throw new BadRequestException('Status must be REJECTED or ACCEPTED');
		}

		const request = await this.prisma.communityMember.findUnique(
			{
				where : {
					userId_communityId : {communityId,userId },
				},
			},
		);

		if (!request || request.status !== CommunityRequestStatus.PENDING)
		{
			throw new ConflictException('Pending join request is not Found');
		}

		const updated = await this.prisma.communityMember.update(
		{
			 where : {
			userId_communityId : { communityId,userId,
			},
		},
		data : {
			status : data.status,
			joinedAt: data.status === CommunityRequestStatus.ACCEPTED ? new Date() : null,
		},
		});

		return ({
			message : data.status === CommunityRequestStatus.ACCEPTED ? 'Join request approved successfully' : 'Join request rejected successfully',
			updated,
		});
	}


	async removeMembers(communityId : string , userId :string,requesterId : string)
	{
		const community =  await this.findCommunity(communityId);


		// here if the owner wants to leave
		if (userId  === community.creatorId  && requesterId === community.creatorId)
		{
			throw new ForbiddenException('The owner must transter ownership before leaving the community');
		}

		if (userId === community.creatorId)
		{
			throw new ForbiddenException('The owner must transter ownership before leaving');
		}
		// only the owner can remove a member or a member leave himself
		if (community.creatorId !== requesterId && userId !== requesterId)
		{
			throw new ForbiddenException('You can not remove this member');
		}

		const existing = await this.prisma.communityMember.findUnique(
			{
				where : {
				userId_communityId : { userId, communityId},
				status : CommunityRequestStatus.ACCEPTED,
				},
			});
		if (!existing)
		{
			throw new NotFoundException('Member record not Found');
		}

		await this.prisma.communityMember.delete({
			where : {
				userId_communityId: {userId, communityId},
			},
		});

		return ({
			message : 'Member removed successfully',
		});
	}

}
