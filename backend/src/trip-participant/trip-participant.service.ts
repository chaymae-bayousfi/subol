
import { UpdateTripParticipantDto } from './dto/update-trip-participant.dto';
import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ParticipantStatus, TripStatus, NotificationType } from '../generated/prisma/enums';
import { unlink } from 'node:fs/promises';
import { NotificationsService } from '../notifications/notifications.service';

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


	async requestToJoin( tripId : string, userId : string) {
		const trip = await this.findTrip(tripId);


		if (trip.creatorId === userId){
			throw new BadRequestException('The creator of the trip can not request to join its own trip');
		}

		if (trip.status !== TripStatus.PLANNED  && trip.status !== TripStatus.IN_PROGRESS) {
				throw new BadRequestException('You can only join the planned trips');
		}

		const existing = await this.prisma.tripParticipant.findUnique(
			{ where : {
				userId_tripId : {userId, tripId},
				}
		});

		const user = await this.prisma.user.findUnique({
					where : {id : userId},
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
		if (existing)
		{
			if (existing.status === ParticipantStatus.ACCEPTED)
			{
				throw new ConflictException('You are already a participant of this trip ');
			}
			if (existing?.status === ParticipantStatus.PENDING)
			{
				throw new ConflictException('You already have a pending request for this trip ');
			}
			if (existing?.status === ParticipantStatus.REJECTED)
			{
				const request =  await this.prisma.tripParticipant.update({
				where : {
						userId_tripId : {
									userId,tripId}
						},
						data : {
							status : ParticipantStatus.PENDING,
							requestedAt : new Date(),
						},
						select : {
								tripId : true,
								userId : true,
								status : true,
								requestedAt : true,
							},
						});
				await this.notificationsService.createNotif({
					userId: trip.creatorId,
					actorId: userId,
					type: NotificationType.TRIP_JOIN_REQUEST,
					title: 'New trip join request',
					message: `${user.profile.userName} requested to join your trip "${trip.title}".`,
					entityType: 'TRIP',
					entityId: trip.id,
				});
				return ({
					message : "Join Request submitted successfully",
					request,
				});
			}
		}

		// counting the only approved participants

		const countParticipants = await this.prisma.tripParticipant.count({
			where : {
				tripId,
				status : ParticipantStatus.ACCEPTED,
				userId: {
					not: trip.creatorId,
				},
			}});
		// counting the owner too
		if (countParticipants + 1 >= trip.maxParticipants)
		{
			throw new BadRequestException('This trip is already full');
		}

		const request =  await this.prisma.tripParticipant.create({
			data: {
				userId,
				tripId,
				status : ParticipantStatus.PENDING,
			}
		});

		await this.notificationsService.createNotif({
				userId: trip.creatorId,
				actorId: userId,
				type: NotificationType.TRIP_JOIN_REQUEST,
				title: 'New trip join request',
				message: `${user.profile.userName} requested to join your trip "${trip.title}".`,
				entityType: 'TRIP',
				entityId: trip.id,
			});

		return ({
			message : "Join Request submitted successfully",
			request,
		});
	}

	// list all the accepted requests
	async listParticipants(tripId : string, requesterId : string) {

		const trip = await this.findTrip(tripId);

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

	async treatRequest(tripId : string, userId	:string, requesterId : string, updateData : UpdateTripParticipantDto)
	{
		const trip = await this.findTrip(tripId);

		if (trip.creatorId !== requesterId)
		{
			throw new ForbiddenException('Only the trip owner can approve or reject the requests');
		}

		if (updateData.status !== ParticipantStatus.ACCEPTED && updateData.status !== ParticipantStatus.REJECTED)
		{
			throw new BadRequestException('Status must be REJECTED or ACCEPTED');

		}

		const request = await this.prisma.tripParticipant.findUnique({
			where : {
				userId_tripId : {userId, tripId},
			},
		});

		if (!request || request.status !== ParticipantStatus.PENDING)
		{
			throw new BadRequestException('Pending join request is not Found');
		}

		if (updateData.status === ParticipantStatus.ACCEPTED){

			const countParticipants = await this.prisma.tripParticipant.count({
				where : {
					tripId : tripId,
					status : ParticipantStatus.ACCEPTED,
				},
			});

			if (countParticipants + 1 >= trip.maxParticipants)
			{
				throw new BadRequestException('This trip is Full');
			}
		}

		const updated = await this.prisma.tripParticipant.update({
			where :
			{
				userId_tripId : {userId, tripId},
			},
			data : {
				status : updateData.status,
			},
		});

		//
		if(updateData.status === ParticipantStatus.ACCEPTED)
		{
			const conv = await this.prisma.conversation.findUnique({
				where:{tripId}
			});
			if(conv)
			{
				await this.prisma.conversationMember.createMany({
					data: [{conversationId: conv.id,userId}],
					skipDuplicates:true
				});
			}
		if (updateData.status === ParticipantStatus.ACCEPTED) {
			await this.notificationsService.createNotif({
				userId: userId,
				actorId: requesterId,
				type: NotificationType.TRIP_JOIN_REQUEST_APPROVED,
				title: 'Trip request approved!',
				message: `Your request to join "${trip.title}" has been approved.`,
				entityType: 'TRIP',
				entityId: tripId,
			});
		}
		else if (updateData.status === ParticipantStatus.REJECTED) {
			await this.notificationsService.createNotif({
				userId: userId,
				actorId: requesterId,
				type: NotificationType.TRIP_JOIN_REQUEST_REJECTED,
				title: 'Trip request rejected!',
				message: `Your request to join "${trip.title}" has been rejected.`,
				entityType: 'TRIP',
				entityId: tripId,
			});
		}

		return ({
			message : updateData.status === ParticipantStatus.ACCEPTED ? 'Join request approved successfully' : 'Join request rejected successfully',
			updated,
		});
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


		if (requesterId !== userId && trip.creatorId !== requesterId) {
			throw new ForbiddenException('You cannot remove this participant',);
		}

		// the creator of the trip  wants to leave their own trip.
		if (userId === trip.creatorId) {

			if (requesterId !== trip.creatorId) {
				throw new ForbiddenException('Only the creator can leave their own trip');
			}

			const count = await this.prisma.tripParticipant.count({
				where: {
					tripId,
					status: ParticipantStatus.ACCEPTED,
				},
			});


			if (count === 0)
			{
				const files = await this.prisma.file.findMany({
						where: {
							post: {
								tripId,
							},
						},
						select: {
							storagePath: true,
						},
					});

					await this.prisma.trip.delete({
						where: {
						id: tripId,
						},
					});

					await this.deleteUploadedFiles(
						files.map((file) => file.storagePath),
					);

					return {
						message: 'Owner left successfully. Trip deleted successfully',
					};
			}

			//finding  an accepted member to become the new owner.
			const newOwner = await this.prisma.tripParticipant.findFirst({
				where: {
					tripId,
					status: ParticipantStatus.ACCEPTED,
				},
				select: {
					userId: true,
				},
			});

			if (!newOwner) {
				throw new NotFoundException('No member available to become the new owner',);
			}

			// Transfer ownership and leave the trip.
			await this.prisma.$transaction(async (tx) => {
				await tx.trip.update({
					where: {
						id: tripId,
					},
					data: {
						creatorId: newOwner.userId,
					},
				});
			});
			await this.prisma.conversationMember.deleteMany({
				where: { userId, conversation: { tripId } },
			});

			return {
				message: 'Ownership transferred. Owner left successfully',
				newOwnerId: newOwner.userId,
			};
		}


		// when a participant is leaving or kicked by the creator
		const existing = await this.prisma.tripParticipant.findUnique({
			where: {
			userId_tripId: {
				userId,
				tripId,
			},
			},
		});

		if (!existing || existing.status !== ParticipantStatus.ACCEPTED) {
			throw new NotFoundException('Participant record not found');
		}

		await this.prisma.tripParticipant.delete({
			where: {
			userId_tripId: {
				userId,
				tripId,
			},
			},
		});

		//
		await this.prisma.conversationMember.deleteMany({
			where: { userId, conversation: { tripId } },
		});
		//

		const user = await this.prisma.user.findUnique({
					where : {id : userId},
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
		if (requesterId === userId) {
			await this.notificationsService.createNotif({
				userId: trip.creatorId,
				actorId: userId,
				type: NotificationType.TRIP_PARTICIPANT_LEFT,
				title: 'Participant left the trip',
				message: `${user.profile.userName} has left your trip "${trip.title}".`,
				entityType: 'TRIP',
				entityId: tripId,
			});
		}
		else if (requesterId === trip.creatorId) {
				await this.notificationsService.createNotif({
					userId: userId,
					actorId: requesterId,
					type: NotificationType.TRIP_PARTICIPANT_REMOVED,
					title: 'Removed from trip',
					message: `You have been removed from the trip "${trip.title}".`,
					entityType: 'TRIP',
					entityId: tripId,
				});
			}

		return {
			message: 'Participant removed successfully',
		};
	}
}

