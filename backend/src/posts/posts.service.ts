import { PrismaService } from '../prisma/prisma.service';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { CommunityRequestStatus, ParticipantStatus } from '../generated/prisma/enums';
import { UpdatePostDto } from './dto/update-post.dto';
import { join, basename } from 'path';
import { unlink } from 'fs/promises';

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
		const posts = await this.prisma.post.findMany({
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
				likes : {
					where : {
						userId : requesterId,
					},
					select : {
						userId : true,
					},
				},

				_count : {
					select : { likes : true, comments : true},
				},
			},
			orderBy : {createdAt : 'desc'},
		});

		return posts.map(({likes, ...post}) => ({
			...post,
			likedByMe : likes.length > 0,
		}));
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
			const posts = await  this.prisma.post.findMany({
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
					likes : {
						where : {
							userId : requesterId,
						},
						select : {
							userId : true,
						},
					},
					_count : {
						select : { likes : true, comments : true},
					},
				},
				orderBy : {createdAt : 'desc'},
			});

		return posts.map(({likes, ...post}) => ({
			...post,
			likedByMe : likes.length > 0,
		}));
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
		const posts = await this.prisma.post.findMany({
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
				likes : {
					where : {
						userId : requesterId,
					},
					select : {
						userId : true,
					},
				},
				_count : {
					select : { likes : true, comments : true},
				},
			},
			orderBy : {createdAt : 'desc'},
		});

		return posts.map(({likes, ...post}) => ({
			...post,
			likedByMe : likes.length > 0,
		}));
	}

	async getPostsOfUser(userId: string, requesterId : string)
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

		const posts =  await this.prisma.post.findMany({
			where : {
				authorId : userId,
				tripId : null,
				communityId : null,
			},
			include : {
				author :{
					select: {
						id : true,
						profile : true,
					},
				},
				files : true,
				likes: {
				where: {
					userId: requesterId,
				},
				select: {
					userId: true,
				},
			},

			_count: {
				select: {
					likes: true,
					comments: true,
				},
			},
		},

			orderBy: {
				createdAt: 'desc',
			},
		});

	return posts.map(({ likes, ...post }) => ({
		...post,
		likedByMe: likes.length > 0,
		}));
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


	private async removeFile(filePath : string)
	{
		try{
			await unlink(filePath);
		}
		catch(error)
		{
			if ((error as NodeJS.ErrnoException).code !== 'ENOENT')
			{
				throw error;
			}
		}
	}

	private getFullPath(storagePath : string) : string
	{
		const allowedReps = ["/uploads/private/posts/","/uploads/private/chatImages/"];

		const directory = allowedReps.find((path) => storagePath.startsWith(path));

		if (!directory)
		{
			throw new BadRequestException('Invalid file path');
		}

		const fileName = storagePath.slice(directory.length);

		if (!fileName || fileName !== basename(storagePath) || fileName === '.' || fileName === '..')
		{
			throw new BadRequestException('Invalid filename');
		}

		const filename = basename(storagePath);

		return join(process.cwd(), 'uploads', directory.replace(/^\/uploads\//, '').replace(/\/$/, ''), filename);
	}



	async removeStoredFile(storagePath: string) {
		try {
			const filePath = this.getFullPath(storagePath);
			await this.removeFile(filePath);
		} catch (error) {
			console.error('Could not delete the stored file:', error);
		}
	}



	async updatePost(postId: string, requesterId: string, updatedData: UpdatePostDto)
	{
		const MAX_FILE_PER_POST = 5;


		const post = await this.prisma.post.findUnique({
		where: { id: postId },
		select: {
				id: true,
				authorId: true,
			},
		});

		if (!post) {
			throw new NotFoundException('Post not found');
		}

		if (post.authorId !== requesterId)
		{
			throw new ForbiddenException('You cannot update this post');
		}

		if (updatedData.tripId !== undefined)
		{
			throw new BadRequestException(
				'You cannot change the trip of an existing post',
			);
		}


		if (updatedData.content !== undefined && (typeof updatedData.content !== 'string' || !updatedData.content.trim()))
		{
			throw new BadRequestException('Post content cannot be empty');
		}


		const fileIds = updatedData.fileIds ?? [];
		const removeFileIds = updatedData.removeFileIds ?? [];


		if (new Set(fileIds).size !== fileIds.length || new Set(removeFileIds).size !== removeFileIds.length)
		{
			throw new BadRequestException('Duplicate file IDs are not allowed');
		}

		//an attachment cannot be both added and removed.
		if (fileIds.some((id) => removeFileIds.includes(id)))
		{
			throw new BadRequestException('The same file cannot be added and removed',);
		}

		const	hasContentUpdate = updatedData.content !== undefined;
		const	hasNewFiles = fileIds.length > 0;
		const	hasRemovedFiles = removeFileIds.length > 0;

		if (!hasContentUpdate && !hasNewFiles && !hasRemovedFiles)
		{
			throw new BadRequestException('No changes provided');
		}


		const result = await this.prisma.$transaction(async (tx) => {


		const existingFiles = await tx.file.findMany({
			where: {
				postId,
				messageId: null,
			},
			select: {
				id: true,
				storagePath: true,
			},
		});


		const filesToRemove = existingFiles.filter((file) =>
			removeFileIds.includes(file.id),
		);


		if (filesToRemove.length !== removeFileIds.length) {
			throw new BadRequestException('One or more files do not belong to this post',);
		}


		const finalFileCount =
			existingFiles.length - filesToRemove.length + fileIds.length;

		if (finalFileCount > MAX_FILE_PER_POST)
		{
			throw new BadRequestException(`A post can have a maximum of ${MAX_FILE_PER_POST} files`,);
		}


		if (hasRemovedFiles)
		{
			await tx.file.deleteMany({
				where: {
					id: { in: removeFileIds },
					postId,
					messageId: null,
				},
			});
		}


		if (hasNewFiles) {
			const attachedFiles = await tx.file.updateMany({
				where: {
					id: { in: fileIds },
					uploaderId: requesterId,
					postId: null,
					messageId: null,
				},
				data: {
					postId,
				},
			});

			if (attachedFiles.count !== fileIds.length)
			{
				throw new BadRequestException('One or more new files are invalid, already attached, or do not belong to you.',);
			}
		}


		const updated = await tx.post.update({
			where: { id: postId },
			data: {
			...(hasContentUpdate
				? { content: updatedData.content!.trim() }
				: {}),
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

		return {
				updated,
				filesToRemove,
			};
		});


		for (const file of result.filesToRemove) {
			await this.removeStoredFile(file.storagePath);
		}

		return {
			message: 'Post updated successfully',
			updated: result.updated,
		};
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
				files : {
					select : {
						storagePath : true,
					},
				},
			},
		});

		if (!post)
		{
			throw new NotFoundException('Post not found');
		}

		const isAuthor =  post.authorId === requesterId;

		const isTripCreator = post.trip?.creatorId === requesterId;


		if (!isAuthor && !isTripCreator)
		{
			throw new ForbiddenException('You cannot remove this post');
		}

		for (const file of post.files) {
			await this.removeStoredFile(file.storagePath);
		}

		return ({
			message : "Post removed successfully",
		});
	}


	private async getFriendshipInfo(currentUserId: string,otherUserId: string)
	{

	if (currentUserId === otherUserId) {
		return {
		status: "SELF",
		direction: "NONE",
		};
	}


	const friendship = await this.prisma.friendship.findFirst({
		where: {
		OR: [
			{
			senderId: currentUserId,
			receiverId: otherUserId,
			},
			{
			senderId: otherUserId,
			receiverId: currentUserId,
			},
		],
		},
		select: {
		status: true,
		senderId: true,
		},
	});

	return {
		status: friendship?.status ?? "NONE",
		direction: !friendship
		? "NONE"
		: friendship.senderId === currentUserId
			? "SENT"
			: "RECEIVED",
		};
	}
// 	async getFeedPosts(requesterId : string)
// 	{
// 		const posts =  await this.prisma.post.findMany(
// 		{
// 			where : {
// 				trip : null,
// 			},
// 			include : {
// 				author :{
// 					include : {
// 						profile : true,
// 					},
// 				},
// 				files : true,
// 				likes: {
// 				where: {
// 					userId: requesterId,
// 				},
// 				select: {
// 					userId: true,
// 				},
// 			},

// 			_count: {
// 				select: {
// 					likes: true,
// 					comments: true,
// 				},
// 			},
// 		},

// 		orderBy: {
// 			createdAt: 'desc',
// 		},
// 	});

// 		return posts.map(({ likes, ...post }) => ({
// 			...post,
// 			likedByMe: likes.length > 0,
// 		}));
// 	}

// }

	async getFeedPosts(requesterId: string)
	{
		const posts = await this.prisma.post.findMany({
			where: {
			trip: null,
			},
			include: {
			author: {
				select: {
				id: true,
				profile: {
					select: {
					firstName: true,
					lastName: true,
					userName: true,
					avatarUrl: true,
					},
				},
				},
			},
			files: true,
			likes: {
				where: {
				userId: requesterId,
				},
				select: {
				userId: true,
				},
			},
			_count: {
				select: {
				likes: true,
				comments: true,
				},
			},
			},
			orderBy: {
			createdAt: "desc",
			},
		});


		const authorIds = [
			...new Set(posts.map((post) => post.authorId)),
		].filter((id) => id !== requesterId);


		const friendships = authorIds.length
			? await this.prisma.friendship.findMany({
				where: {
				OR: [
						{
							senderId: requesterId,
							receiverId: { in: authorIds },
						},
						{
							senderId: { in: authorIds },
							receiverId: requesterId,
						},
					],
				},
				select: {
					senderId: true,
					receiverId: true,
					status: true,
				},
			})
			: [];


		const friendshipMap = new Map();

		for (const friendship of friendships)
		{
			const authorId = friendship.senderId === requesterId ? friendship.receiverId : friendship.senderId;

			friendshipMap.set(authorId, {
				status: friendship.status,
				direction:
					friendship.senderId === requesterId
					? "SENT"
					: "RECEIVED",
			});
		}


		return posts.map(({ likes, ...post }) => ({
			...post,

			author: {
			...post.author,
			friendship:
				post.authorId === requesterId
				? {
					status: "SELF",
					direction: "NONE",
					}
				: friendshipMap.get(post.authorId) ?? {
					status: "NONE",
					direction: "NONE",
					},
			},

			likedByMe: likes.length > 0,
		}));
}
}
