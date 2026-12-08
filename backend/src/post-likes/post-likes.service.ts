import { Profile } from 'passport-google-oauth20';
import { NotificationsService } from './../notifications/notifications.service';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType , ParticipantStatus} from '../generated/prisma/enums';


@Injectable()
export class PostLikesService {
	constructor (private readonly prisma : PrismaService,
		private readonly notificationsService : NotificationsService) {}


	private async checkAccess(postId : string, requesterId : string, action : string)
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
					throw new ForbiddenException(`You cannot ${action} this post`);
				}
			}
		}
	}




	async likePost(postId : string, requesterId : string){


		await this.checkAccess(postId, requesterId, 'like');

		const existingLiked = await this.prisma.postLike.findUnique({
			where : {
				userId_postId :
				{
					userId : requesterId,
					postId,
				},
			},
		});
		if (existingLiked)
		{
			throw new BadRequestException('Post is already liked');
		}

		const like = await this.prisma.postLike.create({
			data : {
				userId : requesterId,
				postId : postId,
			},
		});

		const post = await this.prisma.post.findUnique({
			where : {
				id  : postId
			},
			select : {
				id : true,
				authorId : true,
			},
		});
		if (!post) {
			throw new NotFoundException('Post not found');
		}
		const user = await this.prisma.user.findUnique({
			where : {id : requesterId},
			select : {
				profile : {
					select : {
						userName : true,
					},
				},
			},
		});

		if (!user)
		{
			throw new NotFoundException('user not found');
		}
		if (!user.profile)
		{
			throw new NotFoundException('user not found');
		}
		if (post.authorId !== requesterId)
		{
			await this.notificationsService.createNotif({
				userId: post.authorId,
				actorId: requesterId,
				type: NotificationType.POST_LIKED,
				title: 'New like on your post',
				message:  `${user.profile.userName} liked your post.`,
				entityType: 'POST',
				entityId: post.id,
			});
		}

		return ({
			message : 'Post liked successfully',
			like,
		});
	}

	async unlikePost(postId : string, requesterId : string){

		await this.checkAccess(postId, requesterId, 'unlike');

		const alreadyLiked = await this.prisma.postLike.findUnique({
			where : {
				userId_postId :
				{
					userId : requesterId,
					postId,
				},
			},
		});
		if (!alreadyLiked)
		{
			throw new BadRequestException('Like is not found');
		}

		await this.prisma.postLike.delete(
			{
				where : {
					userId_postId :
					{
						userId : requesterId,
						postId,
					},
			},
		});
		return ({
			message : 'Post unliked successfully',
		});
	}
}
