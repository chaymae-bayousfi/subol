
import { UpdateTripParticipantDto } from './dto/update-trip-participant.dto';
import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ParticipantStatus, TripStatus } from '../generated/prisma/enums';



@Injectable()
export class TripParticipantService {

	constructor (private readonly prisma : PrismaService) {}



	private async findTrip (tripid : string,) {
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

		if (trip.status !== TripStatus.PLANNED) {
				throw new BadRequestException('You can only join the planned trips');
			}

		const existing = await this.prisma.tripParticipant.findUnique(
			{ where : {
				userId_tripId : {userId, tripId},
				}
		});

		if (existing &&  existing.status != ParticipantStatus.REJECTED)
		{
			throw new ConflictException('You already have a request for this trip ');
		}

		// counting the only approved participants

		const countParticipants = await this.prisma.tripParticipant.count({
			where : {
				tripId,
				status : ParticipantStatus.ACCEPTED,
			},
		});

		if (countParticipants >= trip.maxParticipants)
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
		return ({
			message : "Join Request submitted successfully",
			request,
		});
	}

	// list all the accepted requests
	async listParticipants(tripId : string) {

		const trip = await this.findTrip(tripId);

		return this.prisma.tripParticipant.findMany({
			where : {
				tripId : tripId,
				status : ParticipantStatus.ACCEPTED,
			},
			select : {
				userId : true,
				tripId : true,
				status : true,
				joinedAt: true,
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
				joinedAt: true,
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

	async traitRequest(tripId : string, userId	:string, requesterId : string, updateData : UpdateTripParticipantDto)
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

			if (countParticipants >= trip.maxParticipants)
			{
				throw new BadRequestException('This trip is Full');
			}
		}

		const updated = await this.prisma.tripParticipant.update({
			where :
			{
				userId_tripId : {userId, tripId},
			},
			data : {status : updateData.status},
		});

		return ({
			message : updateData.status === ParticipantStatus.ACCEPTED ? 'Join request approved successfully' : 'Join request rejected successfully',
			updated,
		});
	}

	async removeParticipants(tripId  : string, userId : string, requesterId : string)
	{
		const trip = await this.findTrip(tripId);

		if ( requesterId !== userId && trip.creatorId !== requesterId)
		{
			throw new ForbiddenException('You can not remove this  participant');
		}

		const existing = await this.prisma.tripParticipant.findUnique({
			where : {
				userId_tripId : {userId, tripId},
				status : ParticipantStatus.ACCEPTED,
			},
		});

		if (!existing)
		{
			throw new NotFoundException('Participant record not Found');
		}

		await this.prisma.tripParticipant.delete({
			where : {
				userId_tripId : {userId, tripId},
			},
		});

		return ({
			message : 'Participant removed successfully',
		});
	}
}
