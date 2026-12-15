
import { TripParticipanStatustDto } from './dto/trip-participan-status.dto';
import { ConflictException, ForbiddenException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ParticipantStatus, TripStatus, NotificationType } from '../generated/prisma/enums';
import { unlink } from 'node:fs/promises';
import { NotificationsService } from '../notifications/notifications.service';
import { Prisma } from '../generated/prisma/client';

@Injectable()
export class TripParticipantService {

	constructor (private readonly prisma : PrismaService,
				private readonly notificationsService : NotificationsService) {}



	private async  findTrip (tripid : string,) {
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

		if (trip.status === TripStatus.DRAFT && trip.creatorId !== requesterId) 
		{
			throw new NotFoundException('Trip not found');
		}

		return trip;
	}

	private async checkTripCapacity(tx: Prisma.TransactionClient,tripId: string,creatorId: string,maxParticipants: number)
	{
		const acceptedParticipants = await tx.tripParticipant.count({
			where: {
				tripId,
				status: ParticipantStatus.ACCEPTED,
				userId: {
					not: creatorId,
				},
			},
		});

		const totalParticipants = acceptedParticipants + 1;

		if (totalParticipants >= maxParticipants) {
			throw new BadRequestException('This trip is already full');
		}
	}


	async requestToJoin(tripId: string, userId: string) 
		{
			try {
				const result = await this.prisma.$transaction(
					async (tx) => {
						const trip = await tx.trip.findUnique({
							where: { id: tripId },
						});

						if (!trip) {
							throw new NotFoundException('Trip not found');
						}

						if (trip.creatorId === userId) {
							throw new BadRequestException('The creator cannot request to join their own trip');
						}

						if (trip.status !== TripStatus.PLANNED &&
							trip.status !== TripStatus.IN_PROGRESS)
						{
							throw new BadRequestException('You can only join planned or in-progress trips');
						}

						const user = await tx.user.findUnique({
							where: { id: userId },
							select: {
								profile: {
									select: {
										userName: true,
									},
								},
							},
						});

						if (!user?.profile) {
							throw new NotFoundException('User profile not found');
						}

						const existing = await tx.tripParticipant.findUnique({
							where: {
								userId_tripId: { userId, tripId },
							},
						});

						if (existing?.status === ParticipantStatus.ACCEPTED) {
							throw new ConflictException('You are already a participant of this trip');
						}

						if (existing?.status === ParticipantStatus.PENDING) {
							throw new ConflictException('You already have a pending request for this trip');
						}

						await this.checkTripCapacity(tx,tripId,trip.creatorId,trip.maxParticipants);

						let request;

						if (existing?.status === ParticipantStatus.REJECTED) {
							request = await tx.tripParticipant.update({
								where: {
									userId_tripId: { userId, tripId },
								},
								data: {
									status: ParticipantStatus.PENDING,
									requestedAt: new Date(),
								},
							});
						} else {
							request = await tx.tripParticipant.create({
								data: {
									userId,
									tripId,
									status: ParticipantStatus.PENDING,
								},
							});
						}

						return {
								request,
								creatorId: trip.creatorId,
								title: trip.title,
								userName: user.profile.userName,
						};
					},
					{
						isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
					},
				);

				try {

					await this.notificationsService.createNotif({
						userId: result.creatorId,
						actorId: userId,
						type: NotificationType.TRIP_JOIN_REQUEST,
						title: 'New trip join request',
						message: `${result.userName} requested to join your trip "${result.title}".`,
						entityType: 'TRIP',
						entityId: tripId,
					});
				} catch(error)
				{
					console.error('Could not send trip join request notification:', error);
				}

				return {
					message: 'Join request submitted successfully',
					request: result.request,
				};
			} catch (error) {
				if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') 
				{
					throw new ConflictException('The trip was modified by another request. Please try again.');
				}

				if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') 
				{
					throw new ConflictException('You already have a request for this trip');
				}

				throw error;
			}
	}

	// list all the accepted requests
	async listParticipants(tripId : string, requesterId : string) {

		const trip = await this.findTripForViewer(tripId,requesterId);

		const participants = await this.prisma.tripParticipant.findMany({
			where : {
				tripId : tripId,
				status : ParticipantStatus.ACCEPTED,
				userId : {
					not : trip.creatorId,
				}
			},
			select : {
				userId : true,
				tripId : true,
				status : true,
				requestedAt: true,
				user : {
					select:{
						id : true,
						profile: {
							select:{
								userName: true,
								firstName: true,
								lastName : true,
								avatarUrl: true,
							},
						},
					},
				},
			},
		});
		return participants;
	}

	async listPendingRequest(tripId : string, requesterId : string)
{
		const trip = await this.findTrip(tripId);

		if (trip.creatorId !== requesterId)
		{
			throw new ForbiddenException('Only the trip owner can view the list of requests');
		}

		return this.prisma.tripParticipant.findMany({
			where : {
				tripId : tripId,
				status : ParticipantStatus.PENDING,
			},
			select : {
				userId : true,
				tripId : true,
				status : true,
				requestedAt: true,
				user : {
					select:{
						id : true,
						profile: {
							select:{
								userName: true,
								firstName: true,
								lastName : true,
								avatarUrl: true,
							},
						},
					},
				},
			},
		});

	}

	
	async treatRequest(tripId: string,userId: string,requesterId: string,updateData: TripParticipanStatustDto) 
	{
		if (updateData.status !== ParticipantStatus.ACCEPTED &&
			updateData.status !== ParticipantStatus.REJECTED) 
		{
			throw new BadRequestException('Status must be ACCEPTED or REJECTED',);
		}

		let result;
		try {
				result = await this.prisma.$transaction(
					async (tx) => {
						const trip = await tx.trip.findUnique({
							where: { id: tripId },
							select: {
								id: true,
								title: true,
								creatorId: true,
								status: true,
								maxParticipants: true,
							},
						});

						if (!trip) 
						{
							throw new NotFoundException('Trip not found');
						}

						if (trip.creatorId !== requesterId) 
						{
							throw new ForbiddenException('Only the trip owner can approve or reject requests');
						}
						
						if (updateData.status === ParticipantStatus.ACCEPTED &&
							trip.status !== TripStatus.PLANNED &&
							trip.status !== TripStatus.IN_PROGRESS) 
						{
							throw new BadRequestException('You cannot accept requests for this trip anymore');
						}

						const request = await tx.tripParticipant.findUnique({
								where: {
									userId_tripId: { userId, tripId },
								},
							});

						if (!request || request.status !== ParticipantStatus.PENDING) 
						{
							throw new BadRequestException('Pending join request not found');
						}

						if (updateData.status === ParticipantStatus.ACCEPTED) 
						{
							await this.checkTripCapacity(tx,tripId,trip.creatorId,trip.maxParticipants);
						}

						const updated = await tx.tripParticipant.update({
									where: {
										userId_tripId: { userId, tripId },
									},
									data: {
										status: updateData.status,
									},
								});

						// here if the new member is added add him yto the chat
						if (updateData.status === ParticipantStatus.ACCEPTED) 
						{
							const conversation = await tx.conversation.findUnique({
																	where: { tripId },
																	select: { id: true },
																});

							if (conversation) 
							{
								await tx.conversationMember.createMany({
									data: [
										{
											conversationId: conversation.id,
											userId,
										},
									],
									skipDuplicates: true,
								});
							}
						}

						return {
							updated,
							tripTitle: trip.title,
						};
					},
					{
						isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
					},
				);
			} catch (error) 
			{
				if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2034') {
					throw new ConflictException('The trip was modified by another request. Please try again.');
				}
				throw error;
			}

			try {
					if (updateData.status === ParticipantStatus.ACCEPTED) {
						await this.notificationsService.createNotif({
							userId,
							actorId: requesterId,
							type: NotificationType.TRIP_JOIN_REQUEST_APPROVED,
							title: 'Trip request approved!',
							message: `Your request to join "${result.tripTitle}" has been approved.`,
							entityType: 'TRIP',
							entityId: tripId,
						});
					} else {
						await this.notificationsService.createNotif({
							userId,
							actorId: requesterId,
							type: NotificationType.TRIP_JOIN_REQUEST_REJECTED,
							title: 'Trip request rejected!',
							message: `Your request to join "${result.tripTitle}" has been rejected.`,
							entityType: 'TRIP',
							entityId: tripId,
						});
					}
				} catch (error) {
						console.error('Could not send trip request notification:', error);
					}

		return {
					message: updateData.status === ParticipantStatus.ACCEPTED
							? 'Join request approved successfully'
							: 'Join request rejected successfully',
					updated: result.updated,
				};
	}


	private async deleteUploadedFiles(filePaths: string[])
	{

		for (const filePath of filePaths)
		{

			try {
				await unlink(filePath);
			} catch (error) {
				//if the file is already deleted
				if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
					console.error(`Could not delete uploaded file: ${filePath}`, error);
				}
			}
		}
	}

	async removeParticipants(tripId: string,userId: string,requesterId: string) 
	{
		const trip = await this.findTrip(tripId);

		if (requesterId !== userId && trip.creatorId !== requesterId) 
		{
			throw new ForbiddenException('You cannot remove this participant');
		}

		//here whbe the creator wants to leave his own trip.
		if (userId === trip.creatorId) 
		{
			if (requesterId !== trip.creatorId) 
			{
				throw new ForbiddenException('Only the creator can leave their own trip');
			}

			let result;

			try {
					result = await this.prisma.$transaction(
							async (tx) => {
								const acceptedCount = await tx.tripParticipant.count({
									where: {
										tripId,
										status: ParticipantStatus.ACCEPTED,
									},
								});

								// here if only the owner is in the trip
								if (acceptedCount === 0) 
								{
									const files = await tx.file.findMany({
										where: {
											post: {
											tripId,
											},
										},
										select: {
											storagePath: true,
										},
									});

									await tx.trip.delete({
										where: {
											id: tripId,
										},
									});

									return {
										deleted: true as const,
										files: files.map((file) => file.storagePath),
									};
								}

								//here we search for the new owner of the trip
								const newOwner = await tx.tripParticipant.findFirst({
										where: {
											tripId,
											status: ParticipantStatus.ACCEPTED,
										},
										orderBy: {
											requestedAt: 'asc',
										},
										select: {
											userId: true,
										},
									});

								if (!newOwner) 
								{
									throw new NotFoundException('No member available to become the new owner');
								}

								const participants = await tx.tripParticipant.findMany({
									where: {
										tripId,
										status: ParticipantStatus.ACCEPTED,
									},
									select: {
										userId: true,
									},
								});

								//update the trip creator.
								await tx.trip.update({
									where: {
										id: tripId,
									},
									data: {
										creatorId: newOwner.userId,
									},
								});

								//here the new creator must no longer have a participant record.
								await tx.tripParticipant.delete({
									where: {
										userId_tripId: {
											userId: newOwner.userId,
											tripId,
										},
									},
								});

								//remove the previous creator from the trip chat.
								await tx.conversationMember.deleteMany({
									where: {
										userId,
										conversation: {
											tripId,
										},
									},
								});
								// here we remove the owner checklist
								await tx.tripChecklistItem.deleteMany({
										where: {
											tripId,
											userId: requesterId,
										},
									});

								return {
										deleted: false as const,
										newOwnerId: newOwner.userId,
										participantIds: participants.map(
										(participant) => participant.userId,
										),
								};
								},
						{
						isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
						},
					);
				} catch (error) {
						if (error instanceof Prisma.PrismaClientKnownRequestError &&error.code === 'P2034') 
						{
							throw new ConflictException('The trip was modified by another request. Please try again.');
						}
						throw error;
				}
			// here in the case of one person on the trip and the owner wanna leave it 
			if (result.deleted) 
			{
				await this.deleteUploadedFiles(result.files);

				return {
					message: 'Owner left successfully. Trip deleted successfully',
				};
			}

			const newOwner = await this.prisma.user.findUnique({
				where: {
					id: result.newOwnerId,
				},
				select: {
					profile: {
					select: {
						userName: true,
					},
					},
				},
			});

			const newOwnerName = newOwner?.profile?.userName ?? 'a new owner';

			const notificationResults = await Promise.allSettled(
				result.participantIds
					.filter((participantId) => participantId !== userId)
					.map((participantId) =>
					this.notificationsService.createNotif({
						userId: participantId,
						actorId: userId,
						type: NotificationType.TRIP_UPDATED,
						title: 'Trip ownership changed',
						message: `${newOwnerName} is now the owner of the trip "${trip.title}".`,
						entityType: 'TRIP',
						entityId: tripId,
					}),
					),
				);

			notificationResults.forEach((notificationResult) => {
			if (notificationResult.status === 'rejected') {
				console.error(
				'Failed to send trip ownership notification:',
				notificationResult.reason,
				);
			}
			});

			return {
			message: 'Ownership transferred. Owner left successfully',
			newOwnerId: result.newOwnerId,
			};
		}

		// here if a member is kicked or he leaves
		const existing = await this.prisma.tripParticipant.findUnique({
			where: {
			userId_tripId: {
				userId,
				tripId,
			},
			},
		});

		if (!existing || existing.status !== ParticipantStatus.ACCEPTED) 
		{
			throw new NotFoundException('Participant record not found');
		}

		const user = await this.prisma.user.findUnique({
			where: {
			id: userId,
			},
			select: {
			profile: {
				select: {
				userName: true,
				},
			},
			},
		});

		if (!user || !user.profile) 
		{
			throw new NotFoundException('User not found');
		}

		//delete participant and conversation
		await this.prisma.$transaction(async (tx) => {
			await tx.tripParticipant.delete({
			where: {
				userId_tripId: {
				userId,
				tripId,
				},
			},
			});


			await tx.tripChecklistItem.deleteMany({
				where : {
					tripId,
					userId,
				},
			});

			await tx.conversationMember.deleteMany({
			where: {
				userId,
				conversation: {
				tripId,
				},
			},
			});
		});

		try {
				if (requesterId === userId) 
				{
					await this.notificationsService.createNotif({
						userId: trip.creatorId,
						actorId: userId,
						type: NotificationType.TRIP_PARTICIPANT_LEFT,
						title: 'Participant left the trip',
						message: `${user.profile.userName} has left your trip "${trip.title}".`,
						entityType: 'TRIP',
						entityId: tripId,
					});
				} else {
					
						await this.notificationsService.createNotif({
							userId,
							actorId: requesterId,
							type: NotificationType.TRIP_PARTICIPANT_REMOVED,
							title: 'Removed from trip',
							message: `You have been removed from the trip "${trip.title}".`,
							entityType: 'TRIP',
							entityId: tripId,
					});
				}
			} catch (error) 
			{
				console.error('Failed to send participant removal notification:',error,);
			}

		return {
			message: 'Participant removed successfully',
		};
	}

}