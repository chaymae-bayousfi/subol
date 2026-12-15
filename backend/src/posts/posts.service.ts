import { NotificationType } from './../generated/prisma/enums';
import { PrismaService } from '../prisma/prisma.service';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { ParticipantStatus } from '../generated/prisma/enums';
import { UpdatePostDto } from './dto/update-post.dto';;
import { NotificationsService } from '../notifications/notifications.service';
import { StorageService } from '../storage/storage.service';


@Injectable()
export class PostsService {

	constructor ( private readonly prisma : PrismaService,
				private readonly notificationsService : NotificationsService,
				private readonly storageService : StorageService) {}

	async create(data : CreatePostDto, requesterId : string)
	{
		const MAX_FILE_PER_POST = 5;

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


		const fileIds = data.fileIds ?? [];

		if (fileIds.length >  MAX_FILE_PER_POST)
		{
			throw new BadRequestException(`A post can have a maximum of ${MAX_FILE_PER_POST} files`);
		}

		const result = await this.prisma.$transaction(async (tx) => {
			// create the post.
			const post = await tx.post.create({
				data: {
					content: data.content.trim(),
					authorId: requesterId,
					tripId: data.tripId ?? null,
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


			let notificationRecipients: string[] = [];
        	let tripTitle: string | null = null;

			if (post.tripId) {
				const trip = await tx.trip.findUnique({
					where: {
						id: post.tripId,
					},
					select: {
						id: true,
						title: true,
						creatorId: true,
					},
				});
				
				if (!trip)
				{
					throw new NotFoundException('Trip not found');
				}
	
				tripTitle = trip.title;
	
				const recipientIds = new Set<string>();
				recipientIds.add(trip.creatorId);
	
				const participants = await tx.tripParticipant.findMany({
					where: {
						tripId: post.tripId,
						status: ParticipantStatus.ACCEPTED,
					},
					select: {
						userId: true,
					},
				});
	
				for (const participant of participants) {
					recipientIds.add(participant.userId);
				}
				// here we removed the one that created the post so he does not get any notif
				recipientIds.delete(requesterId);
	
				notificationRecipients = Array.from(recipientIds);
			}
	
			const createdPost = await tx.post.findUniqueOrThrow({
				where: {
					id: post.id,
				},
				include: {
					author: {
						select: {
							id: true,
							profile: {
								select: {
									userName: true,
									firstName: true,
									lastName: true,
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
				post: createdPost,
				notificationRecipients,
				tripTitle,
			};
		});
	
		// here after the post is created we send the notif for members of trip and it creator
		if (result.post.tripId && result.tripTitle)
		{
			const notificationResults = await Promise.allSettled(
				result.notificationRecipients.map((userId) =>
					this.notificationsService.createNotif({
						userId,
						actorId: requesterId,
						type: NotificationType.TRIP_POST,
						title: 'New trip post',
						message: `A new post was shared in the trip "${result.tripTitle}".`,
						entityType: 'POST',
						entityId: result.post.id,
					}),
				),
			);
	
			notificationResults.forEach((notification, index) => {
				if (notification.status === 'rejected') {
					console.error(
						`Failed to notify user ${result.notificationRecipients[index]} about post ${result.post.id}:`,
						notification.reason,
					);
				}
			});
		}

	return result.post;
}
	


	async getPersonalPosts(requesterId : string, cursor?: string,  limit : number = 10)
	{
		if (!Number.isInteger(limit)|| limit < 1 || limit > 50)
		{
			throw new BadRequestException('Invalid limit');
		}
		if (cursor)
		{
			const cursorPost = await this.prisma.post.findFirst({
				where : {
					id : cursor,
					tripId : null,
					authorId : requesterId,
				},
				select : {
					id : true,
				},
			});
			if (!cursorPost)
			{
				throw new BadRequestException('Invalid or expired cursor');
			}
		}

		const where = {
			tripId : null,
			authorId: requesterId,
		};
		const posts = await this.prisma.post.findMany({
			where,
			take : limit + 1,
			...(cursor && {
				cursor : {id : cursor},
				skip : 1
			}),
			include : {
				author: {
					select: {
						id: true,
						profile: {
							select: {
								userName: true,
								firstName: true,
								lastName: true,
								avatarUrl: true,
							},
						},
					},
				},
				files:{
						select : {
							id : true,
							originalName : true,
							mimeType : true,
							fileSize : true,
							category : true,
							createdAt : true,
						}
					},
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
			orderBy: [
					{createdAt: "desc"},
					{id : 'desc'},
				],
		});

		const hasNextPage = posts.length > limit;

		const selectedPost = posts.slice(0, limit);

		const returnedPosts =  selectedPost.map(({likes, ...post}) => ({
			...post,
			likedByMe : likes.length > 0,
		}));

		return {
			data : returnedPosts,
			pagination : {
				limit,
				hasNextPage,
				nextCursor: hasNextPage && selectedPost.length > 0 ? selectedPost[selectedPost.length - 1].id : null,
			}
		}
	}



	async getTripPosts(tripId : string, requesterId : string,  cursor?: string,  limit : number = 10)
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
				throw new ForbiddenException('You cannot access this trip posts');
			}

		}

		if (!Number.isInteger(limit)|| limit < 1 || limit > 50)
		{
			throw new BadRequestException('Invalid limit');
		}
		if (cursor)
		{
			const cursorPost = await this.prisma.post.findFirst({
				where : {
					id : cursor,
					tripId : tripId,
				},
				select : {
					id : true,
				},
			});
			if (!cursorPost)
			{
				throw new BadRequestException('Invalid or expired cursor');
			}
		}

		const where = {
			tripId : tripId,
		};

		const posts = await this.prisma.post.findMany({
			where,
			take : limit + 1,
			...(cursor && {
				cursor : {id : cursor},
				skip : 1
			}),
			include : {
				trip : {
					select : {
						creatorId : true,
					},
				},
				author: {
					select: {
						id: true,
						profile: {
							select: {
								userName: true,
								firstName: true,
								lastName: true,
								avatarUrl: true,
							},
						},
					},
				},
				files:{
						select : {
							id : true,
							originalName : true,
							mimeType : true,
							fileSize : true,
							category : true,
							createdAt : true,
						}
					},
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
			orderBy: [
					{createdAt: "desc"},
					{id : 'desc'},
				],
		});

		const hasNextPage = posts.length > limit;

		const selectedPosts = posts.slice(0, limit)

		const authorIds = [
			...new Set(selectedPosts.map((post) => post.authorId)),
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


		const returnedPosts =  selectedPosts.map(({ likes, ...post }) => ({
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
		return {
			data : returnedPosts,
			pagination : {
				limit,
				hasNextPage,
				nextCursor: hasNextPage && selectedPosts.length > 0 ? selectedPosts[selectedPosts.length - 1].id : null,
			}
		}
	}


	async getPostsOfUser(userId: string, requesterId : string, cursor?: string,  limit : number = 10)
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

		if (!Number.isInteger(limit)|| limit < 1 || limit > 50)
		{
			throw new BadRequestException('Invalid limit');
		}
		if (cursor)
		{
			const cursorPost = await this.prisma.post.findFirst({
				where : {
					id : cursor,
					tripId : null,
					authorId : userId,
				},
				select : {
					id : true,
				},
			});
			if (!cursorPost)
			{
				throw new BadRequestException('Invalid or expired cursor');
			}
		}

		const where = {
			tripId : null,
			authorId : userId,
		};
		const posts =  await this.prisma.post.findMany({
			where ,
			take : limit + 1,
			...(cursor && {
				cursor : {id : cursor},
				skip : 1,
			}),
			include : {
				author: {
					select: {
						id: true,
						profile: {
							select: {
								userName: true,
								firstName: true,
								lastName: true,
								avatarUrl: true,
							},
						},
					},
				},
				files:{
						select : {
							id : true,
							originalName : true,
							mimeType : true,
							fileSize : true,
							category : true,
							createdAt : true,
						}
					},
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

			orderBy: [
					{createdAt: "desc"},
					{id : 'desc'},
				],
		});
		const hasNextPage = posts.length > limit;

		const selectedPosts = posts.slice(0, limit);

		const returnedPosts =  selectedPosts.map(({ likes, ...post }) => ({
			...post,
			likedByMe: likes.length > 0,
		}));
		return {
			data : returnedPosts,
			pagination : {
				limit,
				hasNextPage,
				nextCursor: hasNextPage && selectedPosts.length > 0 ? selectedPosts[selectedPosts.length - 1].id : null,
			}
		}
	}

	async getPostsOfUserInTrip(tripId : string, userId : string, requesterId : string, cursor?: string,  limit : number = 10)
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

		if (!Number.isInteger(limit)|| limit < 1 || limit > 50)
		{
			throw new BadRequestException('Invalid limit');
		}
		if (cursor)
		{
			const cursorPost = await this.prisma.post.findFirst({
				where : {
					id : cursor,
					tripId : tripId,
					authorId : userId,
				},
				select : {
					id : true,
				},
			});
			if (!cursorPost)
			{
				throw new BadRequestException('Invalid or expired cursor');
			}
		}

		const where = {
			tripId : tripId,
			authorId : userId,
		};


		const posts = await this.prisma.post.findMany({
			where,
			take : limit + 1,
			...(cursor && {
				cursor : {id : cursor},
				skip : 1,
			}),
			include : {
				trip : {
					select: {
						id : true,
						creatorId : true,
					},
				},
				author: {
					select: {
						id: true,
						profile: {
							select: {
								userName: true,
								firstName: true,
								lastName: true,
								avatarUrl: true,
							},
						},
					},
				},
				files:{
						select : {
							id : true,
							originalName : true,
							mimeType : true,
							fileSize : true,
							category : true,
							createdAt : true,
						}
					},
				likes: {
					where: {
						userId: requesterId,
					},
					select: {
						userId: true,
				},
			},
				_count : {
					select : { likes : true, comments : true},
				},
			},
			orderBy: [
					{createdAt: "desc"},
					{id : 'desc'},
				],
		});

		const hasNextPage = posts.length > limit;

		const selectedPosts = posts.slice(0, limit);
		const returnedPosts =  selectedPosts.map(({ likes, ...post }) => ({
			...post,
			likedByMe: likes.length > 0,
		}));

		return {
			data : returnedPosts,
			pagination : {
				limit,
				hasNextPage,
				nextCursor: hasNextPage && selectedPosts.length > 0 ? selectedPosts[selectedPosts.length - 1].id : null,
			}
		}
	}





	async getPost(postId : string, requesterId : string)
	{
		const post = await this.prisma.post.findUnique({
			where: {
				id: postId,
			},
			include: {
				author: {
					select : {
						id: true,
						profile : {
							select : {
								 	userName: true,
									firstName: true,
									lastName: true,
									avatarUrl: true,
								},
						},
					},
				},
				files:{
						select : {
							id : true,
							originalName : true,
							mimeType : true,
							fileSize : true,
							category : true,
							createdAt : true,
						}
					},
				trip: true,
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
		const { likes, ...postData } = post;

		return {
			...postData,
			likedByMe: likes.length > 0,
		};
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

		//lock the post row so that two action delete and update can't be at the same time 
		const lockedPost = await tx.$queryRaw<{ id: string }[]>`
			SELECT "id"
			FROM "Post"
			WHERE "id" = ${postId}
			FOR UPDATE
		`;

		if (lockedPost.length === 0) 
		{
			throw new NotFoundException('Post not found');
		}
		const currentPost = await tx.post.findUnique({
			where: { id: postId },
			select: {
					id: true,
					authorId: true,
				},
			});

		if (!currentPost) 
		{
			throw new NotFoundException('Post not found');
		}
		if (currentPost.authorId !== requesterId) {
			throw new ForbiddenException('You cannot update this post');
		}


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
			data: hasContentUpdate ? { content: updatedData.content!.trim() } : {},

			include: {
				author: {
					select: {
						id: true,
						profile: {
							select: {
								userName: true,
								firstName: true,
								lastName: true,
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


		await Promise.allSettled(
			result.filesToRemove.map(async (file) => {
				try {
					await this.storageService.removeByStoragePath(file.storagePath);
				} catch (error) {
					console.error(`Could not delete removed post attachment ${file.storagePath}:`,error);
				}
			}),
		);

		return {
			message: 'Post updated successfully',
			updated: result.updated,
		};
}





	async removePost(postId : string, requesterId : string)
	{
		const result = await this.prisma.$transaction(async (tx) => {

			const lockedPost = await tx.$queryRaw<{ id: string }[]>`
				SELECT "id"
				FROM "Post"
				WHERE "id" = ${postId}
				FOR UPDATE
			`;

			if (lockedPost.length === 0) 
			{
				throw new NotFoundException('Post not found');
			}

			const post = await tx.post.findUnique(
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

			const filePaths = post.files.map((file) => file.storagePath);


			await tx.post.delete({
				where : {id : postId},
			});
			return filePaths;
		});

		await Promise.allSettled(
			result.map(async (filePath) => {
				try {
					await this.storageService.removeByStoragePath(filePath);
				} catch (error) {
					console.error(
						`Could not delete post attachment ${filePath}:`,
						error,
					);
				}
			}),
	);
		return ({
			message : "Post removed successfully",
		});
	}


	async getFeedPosts(requesterId: string, cursor?: string,  limit : number = 10)
	{
		if (!Number.isInteger(limit)|| limit < 1 || limit > 50)
		{
			throw new BadRequestException('Invalid limit');
		}
		if (cursor)
		{
			const cursorPost = await this.prisma.post.findFirst({
				where : {
					id : cursor,
					tripId : null,
				},
				select : {
					id : true,
				},
			});
			if (!cursorPost)
			{
				throw new BadRequestException('Invalid or expired cursor');
			}
		}

		const where = {
			tripId : null,
		};

		const posts = await this.prisma.post.findMany({
				where,

				take : limit + 1,
				...(cursor && {
						cursor : {id : cursor},
						skip : 1,
				}),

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
					files:{
						select : {
							id : true,
							originalName : true,
							mimeType : true,
							fileSize : true,
							category : true,
							createdAt : true,
						}
					},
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
				orderBy: [
					{createdAt: "desc"},
					{id : 'desc'},
				],
		});

		const hasNextPage = posts.length > limit;

		const selectedPosts = posts.slice(0, limit);


		const authorIds = [
			...new Set(selectedPosts.map((post) => post.authorId)),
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


		const returnedPosts = selectedPosts.map(({ likes, ...post }) => ({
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

		return {
			data : returnedPosts,
			pagination : {
				limit,
				hasNextPage,
				nextCursor: hasNextPage && selectedPosts.length > 0 ? selectedPosts[selectedPosts.length - 1].id : null,
			}
		}
	}
}
