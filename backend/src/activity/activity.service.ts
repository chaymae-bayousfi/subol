import { PrismaService } from '../prisma/prisma.service';
import { Injectable, NotFoundException, ConflictException, BadRequestException} from '@nestjs/common';
import {extname} from 'path';
import { CreateActivityDto } from './dto/create-activity.dto';
import {ActivityCategory} from '../generated/prisma/client';
import { UpdateActivityDto } from './dto/update-activity.dto';
import {TripDifficulty} from '../generated/prisma/client';
import { Prisma } from '../generated/prisma/client';
import { StorageService } from '../storage/storage.service';


@Injectable()
export class ActivityService {
	constructor(private readonly prisma : PrismaService,
				private readonly storageService : StorageService) {}

	async getAllActivities(search?: string) {
		const where: Prisma.ActivityWhereInput = {
			OR: [
				{name: {contains: search, mode: 'insensitive'   }},
				{description: {contains: search, mode: 'insensitive'  }},
				{location: {contains: search, mode: 'insensitive'  }},
				...(Object.values(ActivityCategory).includes(search as ActivityCategory)
			?[{category:{equals: search as ActivityCategory}}]
		:[]),
				...(Object.values(TripDifficulty).includes(search as TripDifficulty)
			?[{difficulty:{equals: search as TripDifficulty}}]
		:[]),
		],
		};
		return this.prisma.activity.findMany({
			where: search ? where: {}, });
		}

	async getActivityById(activityID: string){
		const activity = await this.prisma.activity.findUnique({
			where: {
				id: activityID,
			},
		});
		if(!activity){
			throw new NotFoundException('Activity not Found');
		}
		return activity;
	}

	async createActivity(dto: CreateActivityDto){
		const name = dto.name.trim();
		const existingActivity = await this.prisma.activity.findFirst({
				where:{
					name:{equals: name,mode: 'insensitive'},
					},
			})
			if(existingActivity){
				throw new ConflictException('an activity with this name already exists');
			}
		return this.prisma.activity.create({
			data: {
				name,
				description: dto.description,
				difficulty: dto.difficulty,
				category: dto.category,
				location: dto.location,
			},
		});
	}

	async updateActivity(activityid: string, dto: UpdateActivityDto){
		return this.prisma.$transaction(async(tx) => {
		const activity = await tx.activity.findUnique({
			where: {id: activityid}
		});
		if(!activity){
			throw new NotFoundException('Activity Not Found');
		}
		const name = dto.name?.trim();
		if(name){
			const existingActivity = await tx.activity.findFirst({
				where:{
					name:{equals: name, mode: 'insensitive'},
					id:{not: activityid},
				},
			});
			if(existingActivity){
				throw new ConflictException('an activity with this name already exists');
			}
		}
		return await tx.activity.update({
			where: {id: activityid},
			data:{

				name,
				description: dto.description,
				category: dto.category,
				difficulty: dto.difficulty,
				location: dto.location,
			}
		});
	},
	{
		isolationLevel:Prisma.TransactionIsolationLevel.Serializable,
	},
);
	}

	async deleteActivity(activityid: string){
		const deletedImage =  await this.prisma.$transaction(async(tx) => {
			const activity = await tx.activity.findUnique({
				where:{ id: activityid}
			});
			if(!activity){
				throw new NotFoundException('Activity Not Found');
			}
			const itineraryCount = await tx.itineraryItem.count({
				where: {
					activityId: activityid,
				},
			});
			if(itineraryCount > 0){
				throw new BadRequestException(`this activity is used by ${itineraryCount} itinerary items`);
			}
			await tx.destinationActivity.deleteMany({
				where:{
					activityId: activityid
				}
			});
			await tx.activity.delete({
				where: {id: activityid}
			});
			return activity.imageUrl;
		},
		{
			isolationLevel:Prisma.TransactionIsolationLevel.Serializable,
		},
	);
	if(deletedImage){
		await this.storageService.removeByStoragePath(deletedImage);
	}
	}

	///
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

	async uploadimage(activityId : string, file : Express.Multer.File)
	{
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw error;
		}

		const activity = await this.prisma.activity.findUnique(
			{
				where : {id : activityId},
				select : {
					imageUrl : true,

				},
			});

		if (!activity)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw new NotFoundException('activity not found');
		}

		const oldImage = activity.imageUrl;
		const imageUrl = `/uploads/activities/${file.filename}`;

		let updatedImage;
		try{
				updatedImage = await this.prisma.activity.updateMany(
				{
					where : {
						id : activityId,
						imageUrl: oldImage,
					},
					data : {
						imageUrl :imageUrl,
					},
				});
				if (updatedImage.count !== 1)
				{
					throw new ConflictException('The activity image was changed by another request. Please try again.');
				}
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw error;
		}
		const updatedActivity = await this.prisma.activity.findUnique({
			where: { id: activityId },
			select: {
				id: true,
				imageUrl: true,
			},
		});
		if (oldImage)
		{
			try{
					await this.storageService.removeByStoragePath(oldImage);
			}
			catch(error)
			{
				console.error("Could not delete the previous activity image: ", error);
			}
		}
		return ({
			message : 'image uploaded successfully',
			updatedImage : updatedActivity,
		});
	}


	async removeImage(activityId: string) {

		const activity = await this.prisma.activity.findUnique({where : {id : activityId}});

		if (!activity)
		{
			throw new NotFoundException('activity not Found');
		}

		if (!activity.imageUrl)
		{
			throw new BadRequestException('The activity does not have a image')
		}
		const oldImage = activity.imageUrl;
		const updated = await this.prisma.activity.updateMany(
			{
				where : {
					id : activityId,
					imageUrl: oldImage
				},
					data : {
						imageUrl : null,
					},
			});
			if (updated.count !== 1) 
			{
				throw new ConflictException('The activity image was changed by another request. Please try again.');
			}

		if (activity.imageUrl)
		{
			try{
				await this.storageService.removeByStoragePath(activity.imageUrl);
			}catch(error)
			{
				console.error('Could not delete the activity image:', error);
			}
		}

		return ({
			message : 'image removed successfully',
			updated,
		});
	}
}
