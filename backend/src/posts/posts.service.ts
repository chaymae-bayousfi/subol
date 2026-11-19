import { PrismaService } from '../prisma/prisma.service';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { CommunityRequestStatus, ParticipantStatus } from '../generated/prisma/enums';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {

	constructor ( private readonly prisma : PrismaService) {}

	async create(data : CreatePostDto, requesterId : string)
	{
		const MAX_FILE_PER_POST = 5;

		if (data.communityId  && data.tripId)
		{
			throw new BadRequestException('A post can not  belong to both a trip and a community ');
		}

		if (!data.content.trim())
		{
			throw new BadRequestException('Post content can not be empty')
		}

		if (data.tripId)
		{
			const trip = await this.prisma.trip.findUnique({
				where : {id : data.tripId},
			});
			if (!trip)
			{
				throw new NotFoundException('Trip not Found');
			}
			// check if the user is part of the trip
			if (requesterId !== trip.creatorId)
			{
				const is_participant = await this.prisma.tripParticipant.findUnique({
				where : {
					userId_tripId : {
						userId : requesterId,
						tripId : data.tripId,
					},
				},
			});

			if (!is_participant || is_participant.status !== ParticipantStatus.ACCEPTED)
			{
				throw new ForbiddenException('Your are not a participant in the trip to post in it');
			}

			}
		}

		if (data.communityId)
		{
			const community = await this.prisma.community.findUnique({where : {id : data.communityId}});
			if (!community)
			{
				throw new NotFoundException('Community not Found');
			}

			if (requesterId !== community.creatorId)
			{
				const is_member = await this.prisma.communityMember.findUnique(
				{
					where : {
						userId_communityId : {
							userId: requesterId,
						communityId : data.communityId,
					},
					},
				});

				if (!is_member || is_member.status !== CommunityRequestStatus.ACCEPTED)
				{
					throw new ForbiddenException('You are not a member of the community to post in it');
				}

			}
		}

		const fileIds = data.fileIds ?? [];

		if (fileIds.length >  MAX_FILE_PER_POST)
		{
			throw new BadRequestException(`A post can have a maximum of ${MAX_FILE_PER_POST} files`);
		}

		return this.prisma.$transaction(async (tx) => {
			// create the post.
			const post = await tx.post.create({
				data: {
					content: data.content,
					authorId: requesterId,
					tripId: data.tripId ?? null,
					communityId: data.communityId ?? null,
				},
			});

			// attach the uploaded files to this post.
			if (fileIds.length > 0) {
				const result = await tx.file.updateMany({
				where: {
					id: { in: fileIds },
					uploaderId: requesterId,
					postId: null,
					messageId: null,
				},
				data: {
					postId: post.id,
				},
				});

				if (result.count !== fileIds.length) {
				throw new BadRequestException(
					'One or more files are invalid, already attached, or do not belong to you.',
				);
				}
			}

			return tx.post.findUniqueOrThrow({
				where: {
					id: post.id,
				},
				include: {
					author: {
						include: {
							profile: {
								select: {
									userName: true,
									avatarUrl: true,
								},
							},
						},
					},
					trip: true,
					community: true,
					files: {
						select: {
							id: true,
							originalName: true,
							mimeType: true,
							fileSize: true,
							category: true,
							createdAt: true,
						},
					},
				},
			});
		});
	}


	async getPersonalPosts(requesterId : string)
	{
		return this.prisma.post.findMany({
			where : {
				authorId : requesterId,
				tripId : null,
				communityId : null,
			},
			include : {
				author :{
					include : {
						profile : true,
					},
				},
				files : true,
				_count : {
					select : { likes : true, comments : true},
				},
			},
			orderBy : {createdAt : 'desc'},
		});
	}


	async getCommunityPosts(communityId : string, requesterId : string)
	{
		const community = await this.prisma.community.findUnique({where : {id : communityId}});
			if (!community)
			{
				throw new NotFoundException('Community not Found');
			}

		// check if the user is in the community
			if (requesterId !== community.creatorId)
			{
				const is_member = await this.prisma.communityMember.findUnique(
				{
					where : {
						userId_communityId : {
							userId: requesterId,
						communityId : communityId,
					},
					},
				});

				if (!is_member || is_member.status !== CommunityRequestStatus.ACCEPTED)
				{
					throw new ForbiddenException('You are not a member of the community to see its post');
				}

			}
			return this.prisma.post.findMany({
			where : {
				tripId : null,
				communityId : communityId,
			},
			include : {
				author :{
					include : {
						profile : true,
					},
				},
				files : true,
				_count : {
					select : { likes : true, comments : true},
				},
			},
			orderBy : {createdAt : 'desc'},
		});
	}


	async getTripPosts(tripId : string, requesterId : string)
	{
		const trip = await this.prisma.trip.findUnique({
				where : {id : tripId},
			});
		if (!trip)
		{
			throw new NotFoundException('Trip not Found');
		}
		// check if the user is part of the trip
		if (requesterId !== trip.creatorId)
		{
			const is_participant = await this.prisma.tripParticipant.findUnique({
			where : {
				userId_tripId : {
					userId : requesterId,
					tripId : tripId,
				},
				},
			});

			if (!is_participant || is_participant.status !== ParticipantStatus.ACCEPTED)
			{
				throw new ForbiddenException('Your are not a participant in the trip to see its post');
			}

		}
		return this.prisma.post.findMany({
			where : {
				tripId : tripId,
				communityId : null,
			},
			include : {
				author :{
					include : {
						profile : true,
					},
				},
				files : true,
				_count : {
					select : { likes : true, comments : true},
				},
			},
			orderBy : {createdAt : 'desc'},
		});
	}

	async getPostsOfUser(userId: string)
	{
		//check if the user exist
		const user = await this.prisma.user.findUnique(
			{
				where : {id : userId},
				select : {id : true},
			});

		if (!user)
		{
			throw new NotFoundException('User not Found');
		}

		return this.prisma.post.findMany({
			where : {
				authorId : userId,
				tripId : null,
				communityId : null,
			},
			include : {
				author :{
					include : {
						profile : true,
					},
				},
				files : true,
				_count : {
					select : { likes : true, comments : true},
				},
			},
			orderBy : {createdAt : 'desc'},
		});
	}

	async getPostsOfUserInTrip(tripId : string, userId : string, requesterId : string)
	{
		const trip = await this.prisma.trip.findUnique({
				where : {id : tripId},
			});
		if (!trip)
		{
			throw new NotFoundException('Trip not Found');
		}

		const user = await this.prisma.user.findUnique(
		{
			where : {id : userId},
			select : {id : true},
		});

		if (!user)
		{
			throw new NotFoundException('User not Found');
		}

		if (requesterId !== trip.creatorId)
		{
			const is_participant = await this.prisma.tripParticipant.findUnique({
			where : {
				userId_tripId : {
					userId : requesterId,
					tripId :tripId,
				},
			},
		});

			if (!is_participant || is_participant.status !== ParticipantStatus.ACCEPTED)
			{
				throw new ForbiddenException('Your are not a participant in the trip to see the posts');
			}
		}


		return this.prisma.post.findMany({
			where : {
				authorId : userId,
				tripId : tripId,
				communityId : null,
			},
			include : {
				author :{
					include : {
						profile : true,
					},
				},
				files : true,
				_count : {
					select : { likes : true, comments : true},
				},
			},
			orderBy : {createdAt : 'desc'},
		});
}



	async getPostsOfUserInCommunity(communityId : string, userId : string, requesterId : string)
	{

		const community = await this.prisma.community.findUnique({
				where : {id : communityId},
			});
		if (!community)
		{
			throw new NotFoundException('Community not Found');
		}

		const user = await this.prisma.user.findUnique(
			{
				where : {id : userId},
				select : {id : true},
			});

		if (!user)
		{
			throw new NotFoundException('User not Found');
		}

		if (requesterId !== community.creatorId)
		{
				const is_member = await this.prisma.communityMember.findUnique(
				{
					where : {
						userId_communityId : {
							userId: requesterId,
						communityId : communityId,
					},
					},
				});

				if (!is_member || is_member.status !== CommunityRequestStatus.ACCEPTED)
				{
					throw new ForbiddenException('You are not a member of the community to post in it');
				}

		}

		return this.prisma.post.findMany({
			where : {
				authorId : userId,
				tripId : null,
				communityId : communityId,
			},
			include : {
				author :{
					include : {
						profile : true,
					},
				},
				files : true,
				_count : {
					select : { likes : true, comments : true},
				},
			},
			orderBy : {createdAt : 'desc'},
		});
	}


	async getPost(postId : string, requesterId : string)
	{
		const post = await this.prisma.post.findUnique(
			{
				where : {
					id : postId,
			},
			include : {
				author : {
					include : {profile: true},
				},
				files : true,
				trip : true,
				community : true,
				likes : true,
				comments : {
					include : {
						user : {
							include : {profile : true},
						},
					},
					orderBy : { createdAt : 'desc'},
				},
				_count : {
					select : {
						likes : true,
						comments : true,
					},
				},
			},
		});

		if (!post)
		{
			throw new NotFoundException('Post not found');
		}
		// check if the post is in trip
		if (post.tripId)
		{
			if (requesterId !== post.trip!.creatorId)
			{
				const participant = await this.prisma.tripParticipant.findUnique({
					where : {
						userId_tripId : {
							userId : requesterId,
							tripId : post.tripId,
						},
					},
				});

				if (!participant || participant.status !== ParticipantStatus.ACCEPTED)
				{
					throw new ForbiddenException('You cannot view the post');
				}
			}
		}
		// check if the post is in community
		if (post.communityId)
		{
			if (requesterId !== post.community!.creatorId)
			{
				const member = await this.prisma.communityMember.findUnique(
					{
						where :{
							userId_communityId : {
								userId : requesterId,
								communityId  : post.community!.id,
							},
						},
					});
				if (!member || member.status !== CommunityRequestStatus.ACCEPTED)
				{
					throw new ForbiddenException('You cannot view the post');
				}
			}
		}
		return post;
	}


	async updatePost(postId : string, requesterId : string, updatedData : UpdatePostDto)
	{
		const post = await this.prisma.post.findUnique(
			{
				where : {
					id : postId,
				},
				select : {
					id : true,
					authorId : true
			},
			});

		if (!post)
		{
			throw new NotFoundException('Post not found');
		}
		if (!updatedData.content?.trim())
		{
			throw new BadRequestException('Post content can not be empty')
		}

		if (post.authorId !== requesterId)
		{
			throw new ForbiddenException('You cannot update this post');
		}

		const updated =  await this.prisma.post.update({
			where : {id : postId},
			data : {
				content : updatedData.content,
			},
		});

		return ({
			message : "Post updated successfully",
			updated,
		});
	}


	async removePost(postId : string, requesterId : string)
	{
		const post = await this.prisma.post.findUnique(
			{
				where : {
					id : postId,
			},

			select : {
				id : true,
				authorId : true,
				trip : {
					select : { creatorId : true},
				},
				community : {
					select : { creatorId : true},
				},
			},
		});

		if (!post)
		{
			throw new NotFoundException('Post not found');
		}

		const isAuthor =  post.authorId === requesterId;

		const isTripCreator = post.trip?.creatorId === requesterId;

		const isCommunityCreator = post.community?.creatorId === requesterId;

		if (!isAuthor && !isTripCreator && !isCommunityCreator)
		{
			throw new ForbiddenException('You cannot remove this post');
		}

		await this.prisma.post.delete({where : {id : postId}});
		return ({
			message : "Post removed successfully",
		});
	}
}
