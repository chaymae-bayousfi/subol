import { NotificationType } from './../generated/prisma/enums';
import { CreateTripDto } from './dto/create-trip.dto';
import { Injectable, NotFoundException , BadRequestException, ForbiddenException, ConflictException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateTripDto } from './dto/update-trip.dto';
import { extname } from 'path';
import {Cron, CronExpression} from "@nestjs/schedule";
import { NotificationsService } from './../notifications/notifications.service';
import { Prisma } from '../generated/prisma/client';
import { StorageService } from '../storage/storage.service';


@Injectable()
export class TripsService {
	constructor(private readonly prisma: PrismaService,
				private readonly notificationsService : NotificationsService,
				private readonly storageService: StorageService) {}

	@Cron(CronExpression.EVERY_MINUTE)
		async updateTripStatuses() 
		{
			const today = this.getUtcStartOfToday();

			await this.prisma.trip.updateMany({
				where: {
					status: {
						in: ['PLANNED', 'IN_PROGRESS'],
					},
					endDate: {
						lt: today,
					},
				},
				data: {
					status: 'COMPLETED',
				},
			});

			await this.prisma.trip.updateMany({
				where: {
					status: 'PLANNED',
					startDate: {
						lte: today,
					},
					endDate: {
						gte: today,
					},
				},
				data: {
					status: 'IN_PROGRESS',
				},
			});
		}


	private parseDateOnly(value: string, fieldName: string): Date
	{
		//accept only YYYY-MM-DD
		const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

		if (!match) 
		{
			throw new BadRequestException(`${fieldName} must be a valid date`);
		}
		const [, year, month, day] = match;

		//always parse at UTC midnight
		const date = new Date(`${year}-${month}-${day}T00:00:00.000Z`);
		//reject impossible dates such as 2026-02-31
		if (date.getUTCFullYear() !== Number(year) || date.getUTCMonth() + 1 !== Number(month) ||
			date.getUTCDate() !== Number(day)) 
		{
			throw new BadRequestException(`${fieldName} must be a valid date`);
		}

		return date;
	}

	private getUtcStartOfToday(): Date 
	{
		const today = new Date();

		return new Date(Date.UTC(
			today.getUTCFullYear(),
			today.getUTCMonth(),
			today.getUTCDate(),
		));
	}


	async create(createTripDto: CreateTripDto, requesterId	: string) 
	{
		const startDate = this.parseDateOnly(createTripDto.startDate, 'Start date');
		const endDate = this.parseDateOnly(createTripDto.endDate, 'End date');

		if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) 
		{
			throw new BadRequestException('Invalid trip dates');
		}

		const today = this.getUtcStartOfToday();
		

		
		if (startDate < today) 
		{
			throw new BadRequestException('The trip start date cannot be in the past');
		}

		if (endDate <= startDate) 
		{
			throw new BadRequestException('End date must be after start date');
		}

		const destination = await this.prisma.destination.findUnique(
			{where : {id : createTripDto.mainDestinationId}});

		if(!destination)
		{
			throw new NotFoundException('Destination not found');
		}

		const trip = await this.prisma.trip.create({
			data: {
				title: createTripDto.title,
				description: createTripDto.description,
				mainDestinationId: createTripDto.mainDestinationId,
				startDate,
				endDate,
				maxParticipants: createTripDto.maxParticipants,
				difficulty: createTripDto.difficulty,
				creatorId: requesterId,
				//
				conversation:{
					create:{
						type:'GROUP',
						name:createTripDto.title,
						members:{
							create:{userId:requesterId}
						}
					}
				}
			},
			include:{conversation:{select:{id:true}}}
		});

		return ({
			message: "Trip created successfuly",
			trip,
		});
	}

	
		private async validateFileSignature(file  : Express.Multer.File)
			{
				const extension = extname(file.originalname).toLowerCase();

				const {fileTypeFromFile} = await import('file-type');

				const detectedType = await fileTypeFromFile(file.path);

				const allowedTypes: Record<string, string[]> = {
					'image/jpeg' : ['.jpg', '.jpeg'],
					'image/png' : ['.png'],
					'image/webp': ['.webp'],
				};

				if (!detectedType)
				{
					throw new BadRequestException('Unsupported or invalid image format');
				}

				const allowedExtensions = allowedTypes[detectedType.mime];

				if (!allowedExtensions || !allowedExtensions.includes(extension)) {
					throw new BadRequestException('Invalid image format');
				}

				return detectedType.mime;

			}





	async uploadCover(tripId : string, file : Express.Multer.File, requesterId : string)
	{
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw error;
		}

		const trip  = await this.prisma.trip.findUnique(
			{
				where : {id : tripId},
				select : {
					id : true,
					creatorId : true,
					coverImageUrl : true,
				},
		});
		if (!trip)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw new NotFoundException('Trip Not Found');
		}

		if (trip.creatorId !== requesterId)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw new ForbiddenException('Only the trip owner can change or add a cover to the trip');
		}

		const oldCover = trip.coverImageUrl;
		const coverUrl = `/uploads/trip/${file.filename}`;

		let updatedcover;
		try {
				const { count } = await this.prisma.trip.updateMany({
					where: {
						id: tripId,
						creatorId: requesterId,
						coverImageUrl: oldCover,
					},
					data: {
						coverImageUrl: coverUrl,
					},
				});

				if (count === 0) 
				{
					throw new ConflictException('The cover was changed at the same time, please try again');
				}
				updatedcover = {id: tripId,coverImageUrl: coverUrl};

			}catch (error) {
				await this.storageService.removeUploadedFile(file.path);
				throw error;
			}
		if (oldCover)
		{
			try {
					await this.storageService.removeByStoragePath(oldCover);
			}
			catch(error)
			{
				console.error("Could not delete the previous trip cover :", error);
			}
		}
		return ({
			message : 'Cover uploaded successfully',
			updatedcover,
		});
	}



	async findAll(requesterId : string, page : number = 1 , limit : number = 12, category: 'ALL' | 'UPCOMING' | 'COMPLETED' = 'ALL',
		scope : 'ALL' | 'MINE' = 'ALL', search : string ='')
	{
		const skip = (page - 1) * limit;

		const today = this.getUtcStartOfToday();

		const conditions: Prisma.TripWhereInput[] = [
			{
				status: {
					in: ['PLANNED', 'IN_PROGRESS', 'COMPLETED'],
				},
			},
		];

		if (scope === 'MINE') {
			conditions.push({
				OR: [
					{ creatorId: requesterId },
					{
						participants: {
							some: {
								userId: requesterId,
								status: 'ACCEPTED',
							},
						},
					},
				],
			});
		}

		if (category === 'UPCOMING') {
			conditions.push({
				status: {
					in: ['PLANNED', 'IN_PROGRESS'],
				},
				endDate: {
					gte: today,
				},
			});
		}

		if (category === 'COMPLETED') {
			conditions.push({
				OR: [
					{ status: 'COMPLETED' },
					{ endDate: { lt: today } },
				],
			});
		}

		if (search.trim()) {
			const searchTerm = search.trim();	
			conditions.push({
				OR: [
					{
							title: {
								contains: searchTerm,
								mode: 'insensitive',
							},
						},
						{
							mainDestination: {
								is: {
									name: {
										contains: searchTerm,
										mode: 'insensitive',
									},
								},
							},
						},
				],
			});
		}

		const where: Prisma.TripWhereInput = {
			AND: conditions,
		};

		const [trips, total] = await Promise.all([
			this.prisma.trip.findMany({
				where,
				skip,
				take: limit,

				orderBy: [
					{ createdAt: 'desc' },
					{ id: 'desc' },
				],

				select: {
					id: true,
					title: true,
					coverImageUrl: true,
					description: true,
					startDate: true,
					endDate: true,
					maxParticipants: true,
					difficulty: true,

					mainDestination: {
						select: {
							id: true,
							name: true,
							region: true,
							mainImageUrl: true,
						},
					},

					creator: {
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

					participants: {
						where: {
							userId: requesterId,
						},
						select: {
							userId: true,
							status: true,
						},
					},

					_count: {
						select: {
							participants: {
								where: {
									status: 'ACCEPTED',
								},
							},
						},
					},
				},
			}),

			this.prisma.trip.count({ where }),
		]);

		const totalPages = Math.ceil(total / limit);

		return {
			data: trips,
			pagination: {
				total,
				page,
				limit,
				totalPages,
				hasNextPage: page < totalPages,
				hasPreviousPage: page > 1,
			},
		};
	}





	async findOne(id : string, requesterId : string) {
		const trip = await this.prisma.trip.findUnique({
			where : { id },
				select : {
						id : true,
						title : true,
						coverImageUrl : true,
						description :true,
						difficulty : true,
						startDate : true,
						endDate : true,
						maxParticipants : true,
						status : true,
						mainDestination : {
							select : {
								id : true,
								name : true,
								region : true,
								mainImageUrl : true,
							},
						},
						creator: {
							select: {
								id : true,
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
						itineraryItems: {
							select: {
								id: true,
								title: true,
								order: true,
								destinationId: true,
								activityId: true,

								destination: {
									select: {
										id: true,
										name: true,
										description: true,
										mainImageUrl: true,
										difficulty: true,
										activities: {
										select: {
											activity: {
											select: {
												id: true,
												name: true,
												description: true,
												imageUrl: true,
											},
											},
										},
										},
									},
								},

								activity: {
									select: {
										id: true,
										name: true,
										description: true,
										imageUrl: true,
										difficulty: true,
									},
								},

								description: true,
								startAt: true,
								endAt: true,
							},

							orderBy: {
								order: "asc",
							},
						},
						participants : {
							select : {
								userId : true,
								status : true,
							},
						},
						conversation: {
							select: { id: true },
						},
				}
		});

		if (!trip){
			throw new NotFoundException('Trips not found');
		}

		if (trip.status === 'DRAFT' && trip.creator.id !== requesterId)
		{
			throw new NotFoundException('Trip not Found');
		}
		return trip;
	}

	private getUtcStartOfNextDay(date: Date): Date 
	{
		return new Date(Date.UTC(
						date.getUTCFullYear(),
						date.getUTCMonth(),
						date.getUTCDate() + 1,
			));
	}
	
	async update(id: string, updatedData: UpdateTripDto,requesterId: string) 
	{
		let updatedTrip ;

		try {
				updatedTrip = await this.prisma.$transaction(async (tx) => {
				
				const trip = await tx.trip.findUnique({
					where: { id },
				});

				if (!trip) 
				{
					throw new NotFoundException('Trip not found');
				}
				if (trip.status === 'COMPLETED')
				{
						throw new BadRequestException('Trip is completed , you cannot update it');
				}
				if (trip.creatorId !== requesterId) 
				{
					throw new ForbiddenException('You are not allowed to update this trip');
				}

				const startDate = updatedData.startDate ? this.parseDateOnly(updatedData.startDate, 'Start date') : trip.startDate;

				const endDate = updatedData.endDate ? this.parseDateOnly(updatedData.endDate, 'End date') : trip.endDate;

				if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()))
				{
					throw new BadRequestException('Invalid trip dates');
				}
				const today = this.getUtcStartOfToday();
				
				if ( updatedData.startDate && startDate.getTime() !== trip.startDate.getTime() && startDate < today) 
				{
					throw new BadRequestException('The trip start date cannot be in the past');
				}

				if (endDate <= startDate) 
				{
					throw new BadRequestException('End date must be after start date');
				}
				const endDateExclusive = this.getUtcStartOfNextDay(endDate);
				
				const invalidItineraryItems = await tx.itineraryItem.count({
					where: {
						tripId: id,
						OR: [
							{
								startAt: {
									lt: startDate,
								},
							},
							{
								endAt: {
									gte: endDateExclusive,
								},
							},
						],
					},
				});

				if (invalidItineraryItems > 0) 
				{
					throw new BadRequestException('You cannot change the trip dates because some itinerary activities would fall outside the new dates. Update the itinerary first.');
				}

				if (updatedData.mainDestinationId) 
				{
					const destination = await tx.destination.findUnique({
						where: {
							id: updatedData.mainDestinationId,
						},
					});

					if (!destination) {
						throw new NotFoundException('Destination not found');
					}
				}

				// do not change the maxParticipants if the number of  users in trip is bigger than what you wanna do 
				const newMaxParticipants = updatedData.maxParticipants ?? trip.maxParticipants;

				const acceptedParticipants = await tx.tripParticipant.count({
					where: {
						tripId: id,
						status: 'ACCEPTED',
					},
				});

				const totalParticipants = acceptedParticipants + 1;

				if (newMaxParticipants < totalParticipants) 
				{
					throw new BadRequestException(`You cannot reduce the maximum participants below ${totalParticipants}, because this trip already has that many accepted participants.`);
				}

				const updatedTrip = await tx.trip.update({
					where: { id },
					data: {
						title: updatedData.title,
						description: updatedData.description,
						startDate,
						endDate,
						difficulty: updatedData.difficulty,
						mainDestinationId: updatedData.mainDestinationId,
						maxParticipants: updatedData.maxParticipants,
					},
				});

				if (updatedData.title !== undefined && updatedData.title !== trip.title)
				{
					await tx.conversation.updateMany({
						where : {
							tripId : id,
						},
						data : {
							name : updatedData.title,
						},
					});
				}
				return updatedTrip;
			}, {
				isolationLevel : Prisma.TransactionIsolationLevel.Serializable,
			});
		}catch(error){
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') 
			{
				throw new ConflictException('The trip was modified by another request. Please try again.');
			}
			throw error;
		}

		// send notifi to all users in trip but the creator of it
		const participants = await this.prisma.tripParticipant.findMany({
			where: {
				tripId: id,
				status: 'ACCEPTED',
				userId: {
					not: requesterId,
				},
			},
			select: {
				userId: true,
			},
		});

		await Promise.allSettled(
			participants.map((participant) =>
				this.notificationsService.createNotif({
					userId: participant.userId,
					actorId: requesterId,
					type: NotificationType.TRIP_UPDATED,
					title: 'Trip updated',
					message: `The trip "${updatedTrip.title}" has been updated by its creator.`,
					entityType: 'TRIP',
					entityId: id,
				}),
			),
		);

		return {
			message: 'Trip updated successfully',
			updated_trip: updatedTrip,
		};
	}


	async remove(id : string, requesterId : string) {
		const trip = await this.prisma.trip.findUnique({
			where : {id},
			select : {
				id : true,
				title : true,
				creatorId : true,
				coverImageUrl : true,
			}
		});

		if (!trip)
		{
			throw new NotFoundException('Trips not found');
		}

		if (trip.creatorId !== requesterId)
		{
			throw new ForbiddenException('Your are not allowed to remove this trip');
		}

	
		const participants = await this.prisma.tripParticipant.findMany({
			where : {
				tripId : id,
				status : 'ACCEPTED',
				userId : {
					not : requesterId,
				},
			},
			select : {
				userId : true,
			}
		});

		const tripFiles = await this.prisma.file.findMany({
			where: {
				post: {
					tripId: id,
				},
			},
			select: {
				storagePath: true,
			},
		});
				
		await this.prisma.trip.delete({where : {id : id}});

		if (trip.coverImageUrl) {
			try {
				await this.storageService.removeByStoragePath(trip.coverImageUrl);
			} catch (error) {
				console.error('Could not delete the trip cover:',error);
			}
		}
			//delete files attached to trip posts
			await Promise.allSettled(
				tripFiles.map(async (file) => {
					try {
							await this.storageService.removeByStoragePath(file.storagePath);
					} catch (error) {
						console.error(`Could not delete post attachment ${file.storagePath}:`,error);
					}
				}),
			);

		await Promise.allSettled(
			participants.map((participant) =>
				this.notificationsService.createNotif({
					userId: participant.userId,
					actorId: requesterId,
					type: NotificationType.TRIP_DELETED,
					title: 'Trip deleted',
					message: `The trip "${trip.title}" has been deleted by its creator.`,
					entityType: 'TRIP',
					entityId: id,
				}),
			),
		);

		return {
			message: 'Trip deleted successfully',
		};

	}





	async removeCover(tripId : string, requesterId :string){
		const trip = await this.prisma.trip.findUnique({where : {id : tripId}});

		if (!trip)
		{
			throw new NotFoundException('trip not Found');
		}

		if (trip.creatorId !== requesterId)
		{
			throw new ForbiddenException('Your not allowed to remove  the trip')
		}

		if (!trip.coverImageUrl)
		{
			throw new BadRequestException('The trip does not have a cover')
		}

		const {count}= await this.prisma.trip.updateMany(
			{
				where : {
					id : tripId,
					creatorId : requesterId,
					coverImageUrl: trip.coverImageUrl
				},
					data : {
						coverImageUrl : null,
					},
				});
			if (count === 0)
			{
				throw new ConflictException('The cover was changed at the same time , please try again');
			}
			const updated = await this.prisma.trip.findUniqueOrThrow({ where : { id : tripId } });
		try{
			await this.storageService.removeByStoragePath(trip.coverImageUrl);
		}catch(error){
			console.error('Could not delete the trip cover: ',error);
		}

		return ({
			message : 'Cover removed successfully',
			updated,
		});
	}

	
	async publishTrip(tripId : string, requesterId : string)
	{
		const trip = await this.prisma.trip.findUnique({
			where : {id : tripId},
			include : {
				itineraryItems : true,
			},
		});

		if (!trip)
		{
			throw new NotFoundException("Trip not found");
		}

		if (trip.creatorId !== requesterId)
		{
			throw new ForbiddenException('You cannot publish this trip');
		}

		if (trip.status !== 'DRAFT')
		{
			throw new BadRequestException('only draft trips can be published');
		}

		if (trip.itineraryItems.length === 0)
		{
			throw new BadRequestException('A trip must have an itinerary before publishing,');
		}

		const today = this.getUtcStartOfToday();

		if (trip.endDate < today) 
		{
			throw new BadRequestException('You cannot publish a trip that has already ended');
		}

		const friendships = await this.prisma.friendship.findMany({
		where: {
			status: 'ACCEPTED',
			OR: [
				{ senderId: requesterId },
				{ receiverId: requesterId },
			],
		},
		select: {
			senderId: true,
			receiverId: true,
		},
		});

		const friendIds = [
			...new Set(
				friendships.map((friendship) =>
				friendship.senderId === requesterId
					? friendship.receiverId
					: friendship.senderId,
				),
			),
		];

		const { count } = await this.prisma.trip.updateMany({
			where: {
				id: tripId, 
				creatorId: requesterId,
			 	status: 'DRAFT'
			},
			data: { status: 'PLANNED' },
		});

		if (count === 0)
		{
			throw new BadRequestException('only draft trips can be published');
		}

		const publishedTrip = await this.prisma.trip.findUniqueOrThrow({ where: { id: tripId } });

		await Promise.allSettled(
			friendIds.map((friendId) =>
				this.notificationsService.createNotif({
					userId: friendId,
					actorId: requesterId,
					type: NotificationType.TRIP_PUBLISHED,
					title: 'New trip published',
					message: `Your friend has published a new trip: "${trip.title}".`,
					entityType: 'TRIP',
					entityId: tripId,
				}),
			),
		);

		return publishedTrip;
	}
}
