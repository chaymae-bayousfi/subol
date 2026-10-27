import { CreateTripDto } from './dto/create-trip.dto';
import { Injectable, NotFoundException , BadRequestException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateTripDto } from './dto/update-trip.dto';

@Injectable()
export class TripsService {
	constructor(private readonly prisma: PrismaService) {}


	async create(createTripDto: CreateTripDto) {
		const startDate = new Date(createTripDto.startDate);
		const endDate = new Date(createTripDto.endDate);

		if (endDate <= startDate){
			throw new BadRequestException('End date must be after start date');
		}

		const creator = await this.prisma.user.findUnique({
			where: {id: createTripDto.creatorId},
		});

		if (!creator){
			throw new NotFoundException('user not found');
		}

		return this.prisma.trip.create({
			data: {
				...createTripDto,
				startDate,
				endDate,

			},
		});
	}

	async findAll() {
		return this.prisma.trip.findMany({
			// where : {
			// 	status: 'COMPLETED',

			// },
			include : {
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
			},
	});
	}

	async findOne(id : string) {
		const trip = await this.prisma.trip.findUnique({
			where : { id },
			include : {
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
					orderBy : {
						order :'asc',

					},
				},
				// itineraryItems: {
				// 	select : {
				// 		title : true,
				// 		destination: true,
				// 		activity : true,
				// 		description: true,
				// 		startAt: true,
				// 		endAt: true,
				// 	},
				// },
			},
		});

		if (!trip){
			throw new NotFoundException('Trips not found');
		}
		return trip;
	}


	async update(id : string, updatedData: UpdateTripDto) {
		const trip = await this.prisma.trip.findUnique({
			where : {id}
		});
		if (!trip){
			throw new NotFoundException('Trips not found');
		}
		const startDate = updatedData.startDate ? new Date(updatedData.startDate) : trip.startDate;

		const endDate = updatedData.endDate ? new Date(updatedData.endDate) : trip.endDate;

		if (endDate <= startDate) {
			throw new BadRequestException('End date must be after start date');
		}

		return this.prisma.trip.update({
			where: { id },
			data: {
				title : updatedData.title,
				description: updatedData.description,
				destination: updatedData.destination,
				startDate: startDate,
				endDate: endDate,
			},
		});
	}

	async remove(id : string) {
		const trip = await this.prisma.trip.findUnique({
			where : {id}
		});

		if (!trip){
			throw new NotFoundException('Trips not found');
		}
		return this.prisma.trip.delete({where : {id : id}});
	}
}
