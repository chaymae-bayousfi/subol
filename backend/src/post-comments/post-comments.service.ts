import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-post-comment.dto';
import { CommunityRequestStatus, ParticipantStatus } from '../generated/prisma/enums';
import { BadRequestException, Injectable,NotFoundException, ForbiddenException } from '@nestjs/common';
import { UpdateCommentDto } from './dto/update-post-comment.dto';



@Injectable()
export class PostCommentsService {
	constructor (private readonly prisma : PrismaService) {}


	private async checkAccess(postId : string, requesterId : string, action : 'add comment' | 'see comments' | 'see this comment' | 'update this comment' | 'delete this comment')
		{
			const post = await this.prisma.post.findUnique({
				where : {
					id  : postId
				},
				select : {
					id : true,
					tripId : true,
					trip : {
						select : {
							creatorId : true,
							id : true,
						},
					},
					communityId : true,
					community : {
						select : {
							creatorId : true,
							id : true,
						},
					},
				},
			});

			if (!post)
			{
				throw new NotFoundException('Post not found');
			}

			if (post.trip)
			{
				if (requesterId !== post.trip.creatorId)
				{
					const participant = await this.prisma.tripParticipant.findUnique({
						where : {
							userId_tripId : {
								userId : requesterId,
								tripId : post.trip.id,
							},
						},
					});
					if (!participant || participant.status !== ParticipantStatus.ACCEPTED)
					{
						throw new ForbiddenException(`You cannot ${action} `);
					}
				}
			}
			if (post.community)
			{
				if (requesterId !== post.community.creatorId)
				{
					const member = await this.prisma.communityMember.findUnique({
						where : {
							userId_communityId : {
								userId : requesterId,
								communityId : post.community.id,
							},
						},
					});
					if (!member || member.status !== CommunityRequestStatus.ACCEPTED)
					{
						throw new ForbiddenException(`You cannot ${action} `);
					}
				}
			}
		}


	async createComment(postId : string, requesterId : string, data : CreateCommentDto)
	{

		await this.checkAccess(postId, requesterId, 'add comment');

		if (!data.content.trim())
		{
			throw new BadRequestException('Comments can not be empty');
		}

		const comment = await this.prisma.postComment.create({

			data : {
				content : data.content.trim(),
				userId : requesterId,
				postId : postId,
			},
		});
		return ({
			message : 'comment created successfully',
			comment,
		});
	}

	async getComments(postId : string, requesterId : string)
	{
		await this.checkAccess(postId, requesterId, 'see comments');

		return this.prisma.postComment.findMany({
			where : {
				postId : postId,
			},
			select : {
				id : true,
				content : true,
				createdAt : true,
				userId : true,
				user : {
					select : {
						profile : {
							select : {
								userName : true,
								avatarUrl : true,
							},
						},
					},
				},
			},
			orderBy : {
				createdAt : 'desc',
			},
		});
	}


	async getComment(postId : string, commentId : string, requesterId : string)
	{
		await this.checkAccess(postId, requesterId, 'see this comment');

		const comment = await this.prisma.postComment.findFirst(
			{
				where :
				{
					id : commentId,
					postId,
				},
				select : {
					id : true,
					content : true,
					userId : true,
					user : {
						select : {
							profile : {
								select : {
									userName : true,
									avatarUrl : true,
								},
							},
						},
					},
				},
			});

		if (!comment)
		{
			throw new NotFoundException('Comment not Found');
		}

		return (comment);
	}



	async updateComment(postId : string, commentId : string, requesterId : string, data : UpdateCommentDto)
	{
		await this.checkAccess(postId, requesterId, 'update this comment');

		if (!data.content?.trim())
		{
			throw new BadRequestException('Comments can not be empty');
		}

		const existingcoment = await this.prisma.postComment.findFirst(
			{
				where : {
					id : commentId,
					postId,
				},
				select : {
					id : true,
					userId: true,
				},
		});

		if (!existingcoment)
		{
			throw new NotFoundException('Comment not Found');
		}

		if (existingcoment.userId !== requesterId)
		{
			throw new ForbiddenException('You cannot update this comment');
		}
		const updated = await this.prisma.postComment.update({
			where : {id : commentId},
			data : {
				content : data.content.trim(),
			},
		});
		return ({
			message : 'Comment updated successfully',
			updated,
		});
	}


	async removeComment(postId : string, commentId : string, requesterId : string)
	{
		await this.checkAccess(postId, requesterId, 'delete this comment');

		const existingcoment = await this.prisma.postComment.findFirst(
			{
				where : {
					id : commentId,
					postId,
				},
				select : {
					id : true,
					userId: true,
				},
		});
		if (!existingcoment)
		{
			throw new NotFoundException('Comment not Found');
		}

		const post = await this.prisma.post.findUnique(
			{
				where : {id : postId},
				select : {
					trip : {
						select :{
							creatorId : true,
						},
					},
					community : {
						select : {
							creatorId : true,
						},
					},
				},
			});

		const isCommentAuthor = existingcoment.userId === requesterId;
		const isTripOwner = post?.trip?.creatorId === requesterId;
		const isCommunityOwner = post?.community?.creatorId === requesterId;

		if (!isCommentAuthor && ! isTripOwner && !isCommunityOwner)
		{
			throw new ForbiddenException('You are not allowed to delete this comment');
		}

		await this.prisma.postComment.delete({where : {id : commentId}});
		return (
			{
				message : 'Comment remmoved successfully',
			});
	}
}
