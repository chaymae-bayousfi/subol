import { CreateTripDto } from './dto/create-trip.dto';
import { Injectable, NotFoundException , BadRequestException, ForbiddenException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateTripDto } from './dto/update-trip.dto';
import { unlink } from 'fs/promises';
import { basename,extname, join } from 'path';
import { tupled } from 'effect/Function';
import { date } from 'effect/Filter';



@Injectable()
export class TripsService {
	constructor(private readonly prisma: PrismaService) {}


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
			throw new NotFoundException('Desstination not found');
		}

		const trip = await this.prisma.trip.create({
			data: {
				...createTripDto,
				startDate,
				endDate,
				creatorId: requesterId
			},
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

		private getFullPath(storagePath : string) : string {
			if (!storagePath.startsWith('/uploads/avatars/'))
			{
				throw new BadRequestException('Invalid avatar path');
			}
				const filename = basename(storagePath);

				return join(process.cwd(), 'uploads', 'avatars', filename);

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
		const coverUrl = `upload/covers/${file.path}`;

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
				await this.removeFile(oldCoverPath);
			}
			catch(error)
			{
				console.error("Could not delete the previous trip cover");
			}
		}
		return ({
			message : 'Cover uploaded successfully',
			updatedcover,
		});
	}



	async findAll() {
		return this.prisma.trip.findMany({
			// where : {
			// 	status: 'COMPLETED',

			// },

			// include : {
			// 	creator: {
			// 		select: {
			// 			id : true,
			// 			profile: {
			// 				select: {
			// 					userName: true,
			// 					firstName: true,
			// 					lastName: true,
			// 					avatarUrl: true,
			// 				},
			// 			},
			// 		},
			// 	},
			// },
			select : {
				title : true,
				coverImageUrl : true,
				description :true,
				mainDestination : true,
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
			select : {
				title : true,
				coverImageUrl : true,
				description :true,
				mainDestination : {
					select : {
						id : true,
						name : true,
						region = true,
						imageUrl : true,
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
					select : {
						title : true,
						destination: {
							select : {
								name : true,
								description : true,
								imageUrl : true,
								difficulty : true,
								activities : {
									select : {
										activity : {
											select : {
												name : true,
												description : true,
												imageUrl: true,
											},
										},
									},
								},
							},
						},
						activity : true,
						description: true,
						startAt: true,
						endAt: true,
					},
					orderBy : {
						createdAt : 'asc',
					}
				},
			},
	});

		if (!trip){
			throw new NotFoundException('Trips not found');
		}
		return trip;
	}


	async update(id : string, updatedData: UpdateTripDto, requesterId	: string) {
		const trip = await this.prisma.trip.findUnique({
			where : {id}
		});
		if (!trip){
			throw new NotFoundException('Trips not found');
		}
		if (trip.creatorId !== requesterId)
		{
			throw new ForbiddenException('Your are not allowed to update this trip');
		}

		const startDate = updatedData.startDate ? new Date(updatedData.startDate) : trip.startDate;

		const endDate = updatedData.endDate ? new Date(updatedData.endDate) : trip.endDate;

		if (endDate <= startDate) {
			throw new BadRequestException('End date must be after start date');
		}

		const updated_trip = await this.prisma.trip.update({
			where: { id },
			data: {
				title : updatedData.title,
				description: updatedData.description,
				startDate: startDate,
				endDate: endDate,
				status: updatedData.status,
				difficulty: updatedData.difficulty,
			},
		});

		return ({
			message : "Trip updated successfuly",
			updated_trip,
		});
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

		await this.prisma.trip.delete({where : {id : id}});

		return ({
			message : "Trip deleted successfuly"
		});
	}
}
