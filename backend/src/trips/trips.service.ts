import { NotificationType } from './../generated/prisma/enums';
import { CreateTripDto } from './dto/create-trip.dto';
import { Injectable, NotFoundException , BadRequestException, ForbiddenException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateTripDto } from './dto/update-trip.dto';
import { unlink } from 'fs/promises';
import { basename,extname, join } from 'path';
import {Cron, CronExpression} from "@nestjs/schedule";
import { NotificationsService } from './../notifications/notifications.service';
import { Prisma } from '../generated/prisma/client';


@Injectable()
export class TripsService {
	constructor(private readonly prisma: PrismaService,
			private readonly notificationsService : NotificationsService) {}

	@Cron(CronExpression.EVERY_MINUTE)
	async updateTripStatuses(){
		const now = new Date();

		await this.prisma.trip.updateMany({
			where : {
				status : {
					in : ['PLANNED', 'IN_PROGRESS'],
				},
				endDate : {
					lte : now,
				},
			},
			data:{
				status : 'COMPLETED',
			},
		});

		await this.prisma.trip.updateMany({
			where : {
				status : {
					in : ['PLANNED'],
				},
				startDate : {
					lte : now,
				},
				endDate : {
					gt : now,
				},
			},
			data:{
				status : 'IN_PROGRESS',
			},
		});

	}




	async create(createTripDto: CreateTripDto, requesterId	: string) {
		const startDate = new Date(createTripDto.startDate);
		const endDate = new Date(createTripDto.endDate);

		if (endDate <= startDate){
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

		private getFullPath(storagePath : string) : string  | null{
			if (storagePath.startsWith('https://') || storagePath.startsWith('http://')) {
				return null;
			}
			if (!storagePath.startsWith('/uploads/trip/'))
			{
				throw new BadRequestException('Invalid trip cover path');
			}
				const filename = basename(storagePath);

				return join(process.cwd(), 'uploads','public','trip', filename);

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
			await this.removeFile(file.path);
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
			await this.removeFile(file.path);
			throw new NotFoundException('Trip Not Found');
		}

		if (trip.creatorId !== requesterId)
		{
			await this.removeFile(file.path);
			throw new ForbiddenException('Only the trip owner can change or add a cover to the trip');
		}

		const oldCover = trip.coverImageUrl;
		const coverUrl = `/uploads/trip/${file.filename}`;

		let updatedcover;
		try {
			 updatedcover = await this.prisma.trip.update(
				{
					where : {id : tripId},
					data :{
						coverImageUrl : coverUrl,
					},
					select : {
						id : true,
						coverImageUrl : true,
					},
				});
		}
		catch (error)
		{
			await this.removeFile(file.path);
			throw error;
		}

		if (oldCover)
		{
			try {

				const oldCoverPath = this.getFullPath(oldCover);
				if (oldCoverPath)
				{
					await this.removeFile(oldCoverPath);
				}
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

		const today = new Date();
		today.setHours(0, 0, 0, 0);

		const where: Prisma.TripWhereInput = {
			status: {
				in: ['PLANNED', 'IN_PROGRESS', 'COMPLETED'],
			},
		};

		if (scope === 'MINE')
		{
			where.creatorId = requesterId;
		}

		if (category === 'UPCOMING')
		{
			where.status = {
				in: ['PLANNED', 'IN_PROGRESS'],
			};

			where.endDate = {
				gte: today,
			};
		}

		if (category === 'COMPLETED')
		{
			where.OR = [
				{
					status: 'COMPLETED',
				},
				{
					endDate: {
						lt: today,
					},
				},
			];
		}

		if (search?.trim())
		{
			const searchTerm = search.trim();

			where.AND = [
				{
					OR: [
						{
							title: {contains: searchTerm,mode: 'insensitive'},
						},
						{
							mainDestination: {
								is: {
									name: {contains: searchTerm,mode: 'insensitive'},
								},
							},
						},
						{
							mainDestination: {
								is: {
									region: {contains: searchTerm,mode: 'insensitive'},
								},
							},
						},
					],
				},
			];
		}

		const [trips, total] = await  Promise.all([

			this.prisma.trip.findMany({
				where,
				skip,
				take : limit,

				orderBy: [
					{ createdAt: 'desc' },
					{ id: 'desc' },
				],

				select : {
					id : true,
					title : true,
					coverImageUrl : true,
					description :true,
					startDate : true,
					endDate : true,
					maxParticipants  : true,
					difficulty : true,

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
									status: "ACCEPTED",
								},
							},
						},
					},
				},
		}),

		this.prisma.trip.count({where}),
		]);

		const totalPages = Math.ceil(total / limit);

		return {
			data : trips,
			pagination : {
				total,
				page,
				limit,
				totalPages,
				hasNextPage : page < totalPages,
				hasPreviousPage: page > 1,
			}
		};
	}




	async findOne(id : string) {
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
		return trip;
	}


	
	async update(id: string, updatedData: UpdateTripDto,requesterId: string) 
	{
		const updatedTrip = await this.prisma.$transaction(async (tx) => {
			
			const trip = await tx.trip.findUnique({
				where: { id },
			});

			if (!trip) 
			{
				throw new NotFoundException('Trip not found');
			}

			if (trip.creatorId !== requesterId) 
			{
				throw new ForbiddenException('You are not allowed to update this trip');
			}

			const startDate = updatedData.startDate ? new Date(updatedData.startDate) : trip.startDate;

			const endDate = updatedData.endDate ? new Date(updatedData.endDate) : trip.endDate;

			if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()))
			{
				throw new BadRequestException('Invalid trip dates');
			}

			if (endDate <= startDate) 
			{
				throw new BadRequestException('End date must be after start date');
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

			if (newMaxParticipants < acceptedParticipants) 
			{
				throw new BadRequestException(`You cannot reduce the maximum participants below ${acceptedParticipants}, because this trip already has that many accepted participants.`);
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
		});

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


	private getPostFileFullPath(storagePath: string): string
	{
		if (!storagePath.startsWith('/uploads/private/posts/')) {
			throw new BadRequestException('Invalid post file path');
		}

		const filename = basename(storagePath);

		return join(process.cwd(),'uploads','private','posts',filename,
);
	}

	async remove(id : string, requesterId : string) {
		const trip = await this.prisma.trip.findUnique({
			where : {id}
		});

		if (!trip){
			throw new NotFoundException('Trips not found');
		}

		if (trip.creatorId !== requesterId)
		{
			throw new ForbiddenException('Your are not allowed to remove this trip');
		}

		if (trip.coverImageUrl)
		{
			const coverPath = this.getFullPath(trip.coverImageUrl);

			await this.prisma.trip.update(
			{
				where : {
					id : id},
					data : {
						coverImageUrl : null,
					},
				},
			);

			if (coverPath)
			{
				await this.removeFile(coverPath);
			}
		}


		await this.prisma.trip.delete({where : {id : id}});

		return ({
			message : "Trip deleted successfuly"
		});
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

		const coverPath = this.getFullPath(trip.coverImageUrl);


		const apdated = await this.prisma.trip.update(
			{
				where : {
					id : tripId},
					data : {
						coverImageUrl : null,
					},
				},
		);

		if (coverPath)
		{
			await this.removeFile(coverPath);
		}

		return ({
			message : 'Cover removed successfully',
			apdated,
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

		 if (trip.endDate <= new Date()) 
		{
			throw new BadRequestException('You cannot publish a trip that has already ended');
		}

		return  this.prisma.trip.update({
			where : {id : tripId},
			data : {
				status : 'PLANNED',
			},
		});
	}

}
