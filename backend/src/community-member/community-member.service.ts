import { CommunityRole } from './../generated/prisma/enums';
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
			throw new BadRequestException('The creator of the community can not request to join its own community');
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
			if (existing.status === CommunityRequestStatus.ACCEPTED)
			{
				throw new ConflictException('You are already a member of  community ');
			}
			if (existing?.status === CommunityRequestStatus.PENDING)
			{
				throw new ConflictException('You already have a pending request for this community ');
			}
			if (existing.status === CommunityRequestStatus.REJECTED)
			{
				const request =  await this.prisma.communityMember.update({
					where : {
						userId_communityId : {
							userId : requesterId,
							communityId}
					},
					data : {
						status : CommunityRequestStatus.PENDING,
						requestedAt : new Date(),
					},
					select : {
						communityId : true,
						userId : true,
						status : true,
						requestedAt : true,
						joinedAt : true,
					},
				});

				return ({
					message : "Join Request submitted successfully",
					request,
				});
			}
		}
		const  request = await this.prisma.communityMember.create({
			data : {
				communityId : communityId,
				userId : requesterId,
				status : CommunityRequestStatus.PENDING,
			},
			select : {
						communityId : true,
						userId : true,
						status : true,
						requestedAt : true,
						joinedAt : true,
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
			throw new ForbiddenException('Only the community owner can view the list of requests');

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
				role : true,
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
		select : {
						communityId : true,
						userId : true,
						status : true,
						requestedAt : true,
						joinedAt : true,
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

			// only the owner can remove a member or a member leave himself
		if (community.creatorId !== requesterId && userId !== requesterId)
		{
			throw new ForbiddenException('You can not remove this member');
		}

		const existing = await this.prisma.communityMember.findUnique(
			{
				where : {
				userId_communityId : { userId, communityId},
				},
			});

		if (!existing || existing.status !== CommunityRequestStatus.ACCEPTED)
		{
			throw new NotFoundException('Member record not Found');
		}

		// here if the owner wants to leave
		if (userId === community.creatorId && requesterId === community.creatorId)
		{
			// check if the owner the only one on the community

			const count = await this.prisma.communityMember.count({
					where : {
						communityId : communityId,
						status : CommunityRequestStatus.ACCEPTED,
					},
			});

			if (count == 1)
			{
				// remove the community
				await this.prisma.community.delete( {where : {id : communityId}});
				return ({
				message : 'Owner leaves successfully and Community is removed successfully',
				});
			}
			// then gave the ownership to another one then leave

			// find anothem member to be the owner

			const newOwner = await this.prisma.communityMember.findFirst({
				where : {
					communityId : communityId,
					role : {
						not : CommunityRole.OWNER,
					},
					status : CommunityRequestStatus.ACCEPTED,
				},
			});

			if (!newOwner)
			{
				throw new NotFoundException('No  member availabale to be the new owner ');
			}

			// then remove the ownership from the owner
			await this.prisma.$transaction(async(trn) => {
				// make the owner a normal member

				await trn.communityMember.update({
					where : {
						userId_communityId : {
							userId, communityId
						},
					},
					data : {
						role : CommunityRole.MEMBER,
					}
				});
				// make the newOwner the owner
				await trn.communityMember.update({
					where : {
						userId_communityId : {
							userId: newOwner.userId
							, communityId,
						},
					},
					data : {
						role : CommunityRole.OWNER,
					}
				});

				await trn.community.update({
					where : {
						id : communityId,
					},
					data : {
						creatorId : newOwner.userId,
					},
				});
				// then remove the  owner from the members list

				await trn.communityMember.delete({
					where : {
						userId_communityId : {userId, communityId},
					},
				});
			});

			return ({
				message : ' Ownership transferred and Owner leaves successfully',
			});

		}


		await this.prisma.communityMember.delete({
			where : {
				userId_communityId: {userId, communityId},
			},
		});

		return ({
			message :'Member removed successfully',
		});
	}

}
