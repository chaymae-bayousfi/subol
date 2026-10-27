import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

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


	async join( tripId : string, userId : string) {
		const trip = await this.findTrip(tripId);
	}
}
