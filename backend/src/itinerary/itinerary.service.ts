import { NotificationsService } from './../notifications/notifications.service';
import { UpdateItineraryItemDto } from './dto/update-itinerary-item.dto';
import { CreateItineraryItemDto } from './dto/create-itinerary-item.dto';
import { BadRequestException, ForbiddenException, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';


@Injectable()
export class ItineraryService {
	constructor(private readonly prisma:PrismaService,
		private readonly notificationsService : NotificationsService) {}


	private async findTrip (tripid : string) {
		const trip = await this.prisma.trip.findUnique({
			where: {id : tripid},
		});

		if (!trip){
			throw new NotFoundException('Trip not Found');
		}
		return trip;
	}

	private async findTripForViewer(tripId: string, requesterId: string) 
	{
		const trip = await this.findTrip(tripId);

		if (trip.status === 'DRAFT' && trip.creatorId !== requesterId) 
		{
			throw new NotFoundException('Trip not found');
		}

		return trip;
	}

	// Validate Dates

	private validateDates(tripStart: Date,tripEnd: Date,itineraryStart: Date,itineraryEnd: Date)
	{
		if (Number.isNaN(itineraryStart.getTime()) || Number.isNaN(itineraryEnd.getTime())) 
		{
			throw new BadRequestException('Please provide valid itinerary dates.');
		}

		if (itineraryEnd <= itineraryStart) 
		{
			throw new BadRequestException('End time should be after start time.');
		}

		const tripEndOfDay = new Date(tripEnd);
		tripEndOfDay.setUTCHours(23, 59, 59, 999);

		if (itineraryStart < tripStart || itineraryEnd > tripEndOfDay) 
		{
			throw new BadRequestException('Itinerary dates must be within the trip dates.');
		}
	}


	async create(tripid : string, createItineraryItemDto : CreateItineraryItemDto, requesterId	:string) 
	{
		try {
			const itinery = await this.prisma.$transaction(
					async (tx) => {
						const trip = await tx.trip.findUnique({
								where: { id: tripid },
							});

						if (!trip) 
						{
							throw new NotFoundException('Trip not Found');
						}

						if (trip.creatorId !== requesterId) 
						{
							throw new ForbiddenException('You are not allowed to create an itinerary');
						}

						const startAt = new Date(createItineraryItemDto.startAt);
						const endAt = new Date(createItineraryItemDto.endAt);

						this.validateDates(trip.startDate,trip.endDate,startAt,endAt);

						const destinationActivity =
							await tx.destinationActivity.findUnique({
								where: {
									destinationId_activityId: {
										destinationId: createItineraryItemDto.destinationId,
										activityId: createItineraryItemDto.activityId,
									},
								},
							});

						if (!destinationActivity)
						{
							throw new BadRequestException('This activity is not available at this destination');
						}

						const existedOrder = await tx.itineraryItem.findUnique({
							where: {
								tripId_order: {
									tripId: trip.id,
									order: createItineraryItemDto.order,
								},
							},
						});

						if (existedOrder) 
						{
							throw new BadRequestException('This order is already used in the itinerary');
						}

						return tx.itineraryItem.create({
							data: {
								title: createItineraryItemDto.title,
								destinationId: createItineraryItemDto.destinationId,
								activityId: createItineraryItemDto.activityId,
								description: createItineraryItemDto.description,
								startAt,
								endAt,
								order: createItineraryItemDto.order,
								tripId: trip.id,
							},
						});
					},
				{
					isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
				},
			);
			return {
				message: 'Itinerary Item created successfully',
				itinery,
			};
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2034' || error.code === 'P2002'))
			{
				throw new ConflictException('Another request modified the itinerary. Please try again.');
			}
			throw error;
		}
	}

	async findAll(tripId : string, requesterId : string) {
		await this.findTripForViewer(tripId, requesterId);

		return this.prisma.itineraryItem.findMany({
			where: { tripId },
			include: {
			activity: true,
			destination: {
				select: {
				id: true,
				name: true,
				description: true,
				mainImageUrl: true,
				difficulty: true,
				},
			},
			},
				orderBy: {
				order: "asc",
			},
		});
	}

	async findOne(tripid : string, id : string, requesterId : string) {
		await this.findTripForViewer(tripid, requesterId);
		const item = await this.prisma.itineraryItem.findFirst({
			where :{
				tripId: tripid,
				id : id,
			},
			include : {
				activity : true,
				destination : true,
			},
		});

		if (!item) {
			throw new NotFoundException('Itinerary item not found for this trip',);
		}
		return item;
	}

	async update(tripId: string, id : string, updateaData : UpdateItineraryItemDto, requesterId	:string) 
	{
		let result;
		try {
				result = await this.prisma.$transaction(async (tx) => {

					const trip = await tx.trip.findUnique({
						where: { id: tripId },
					});

					if (!trip) 
					{
						throw new NotFoundException('Trip not Found');
					}

					if (trip.creatorId !== requesterId)
					{
						throw new ForbiddenException('Your are not allowed to modify  an itinerary');
					}
					const item = await tx.itineraryItem.findFirst({
							where :{
								tripId: tripId,
								id : id,
							},
						});

					if (!item) 
					{
						throw new NotFoundException('Itinerary item not found for this trip',);
					}

					const startDate = updateaData.startAt ? new Date(updateaData.startAt) : item.startAt;

					const endDate = updateaData.endAt ? new Date(updateaData.endAt) : item.endAt;

					this.validateDates(trip.startDate, trip.endDate, startDate, endDate);

					if (item.order  !== updateaData.order && updateaData.order !== undefined)
					{
						const existedOrder = await tx.itineraryItem.findUnique(
							{
								where : {
									tripId_order : {
										tripId : trip.id,
										order : updateaData.order,
									},
								},
							});

						if (existedOrder)
						{
							throw new BadRequestException('This order is already used in the itinerary');
						}
					}
					
					const destinationId = updateaData.destinationId ??  item.destinationId;
					const activityId = updateaData.activityId ?? item.activityId;
					
					const relationshipChanged = destinationId !== item.destinationId || activityId !== item.activityId;

					if (relationshipChanged)
					{
						const destinationActivity = await tx.destinationActivity.findUnique(
							{
								where : {
									destinationId_activityId : {
										destinationId : destinationId,
										activityId : activityId,
									},
								},
							});
				
						if (!destinationActivity)
						{
							throw new BadRequestException('This activity is not available at this destination');
						}
					}
					const new_title = updateaData.title !== undefined ? updateaData.title : item.title;
					const new_description = updateaData.description  !== undefined ? updateaData.description : item.description;
					const new_order = updateaData.order  !== undefined ? updateaData.order : item.order;

					const updatedItem =  await tx.itineraryItem.update({
						where : {id: item.id},
						data: {
							title : new_title,
							description : new_description,
							destinationId,
							activityId,
							startAt: startDate,
							endAt: endDate,
							order : new_order,
						},
						include: {
							activity: true,
							destination: true,
						},
					});
				return {updatedItem, trip};
			}, {isolationLevel : Prisma.TransactionIsolationLevel.Serializable});

				const {updatedItem, trip} = result;

				const participants = await this.prisma.tripParticipant.findMany({
						where: {
							tripId: tripId,
							status: 'ACCEPTED',
							userId: {
								not: trip.creatorId,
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
				type: NotificationType.TRIP_ITINERARY_UPDATED,
				title: 'Trip Itinerary updated',
				message: `The itinerary of trip "${trip.title}" has been updated by its creator.`,
				entityType: 'TRIP',
				entityId: tripId,
				}),
			),
			);
			return ({
				message : "Itinerary Item updated successfully",
				updatedItem,
			});
		}catch(error)
		{
			if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2034' || error.code === 'P2002'))
			{
				throw new ConflictException('The trip was modified by another request, please try again');
			}
			throw error;
		}
	}

	async remove(tripId : string, id : string, requesterId	:string) 
	{
		try{
			const trip = await this.prisma.$transaction(
			async (tx) => {
				const trip = await tx.trip.findUnique({
					where: { id: tripId },
				});

				if (!trip) {
					throw new NotFoundException('Trip not Found');
				}
				if (trip.creatorId !== requesterId)
				{
					throw new ForbiddenException('Your are not allowed to remove  an itinerary');
				}
				const item = await tx.itineraryItem.findFirst({
					where :{
						tripId: tripId,
						id : id,
					},
				});
		
				if (!item)
				{
					throw new NotFoundException('Itinerary item not found for this trip',);
				}
				await  tx.itineraryItem.delete({where : {id : item.id}});
				return trip;
				}, {
					isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
				},	
			);

			const participants = await this.prisma.tripParticipant.findMany({
				where: {
					tripId: tripId,
					status: 'ACCEPTED',
					userId: {
						not: trip.creatorId,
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
				type: NotificationType.TRIP_ITINERARY_UPDATED,
				title: 'Trip Itinerary updated',
				message: `The itinerary of trip "${trip.title}" has been updated by its creator.`,
				entityType: 'TRIP',
				entityId: tripId,
				}),
			),
		);
			return ({
				message : "Itinerary Item removed successfully"
			});
		}catch (error)
		{
			if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2034' || error.code === 'P2002'))
			{
				throw new ConflictException('Another request modified the itinerary , Please try again.');
			}
			throw error;
		}	
	}
			
			
			
}
