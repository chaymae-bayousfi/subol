import { PrismaService } from '../prisma/prisma.service';
import { Injectable, NotFoundException, BadRequestException} from '@nestjs/common';
import { unlink } from 'fs/promises';
import { basename, extname, join } from 'path';
import { CreateActivityDto } from './dto/create-activity.dto';
import {ActivityCategory} from '../generated/prisma/client';
import { UpdateActivityDto } from './dto/update-activity.dto';
import {TripDifficulty} from '../generated/prisma/client';
import { Prisma } from '../generated/prisma/client';





@Injectable()
export class ActivityService {
	constructor(private readonly prisma : PrismaService) {}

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
		return this.prisma.activity.create({
			data: {
				name: dto.name,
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
		return await tx.activity.update({
			where: {id: activityid},
			data:{

				name: dto.name,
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
		return this.prisma.$transaction(async(tx) => {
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
		return tx.activity.delete({
			where: {id: activityid}
		});
	},
	{
		isolationLevel:Prisma.TransactionIsolationLevel.Serializable,
	},
	);
	}

	///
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


	private getFullPath(storagePath : string) : string | null {
		if (storagePath.startsWith('https://') || storagePath.startsWith('http://'))
		{
				return null;
		}
		if (!storagePath.startsWith('/uploads/activities/'))
		{
			throw new BadRequestException('Invalid activity path');
		}
		const filename = basename(storagePath);

		return join(process.cwd(), 'uploads','public', 'activities', filename);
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

	async uploadimage(activityId : string, file : Express.Multer.File)
	{
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.removeFile(file.path);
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
			await this.removeFile(file.path);
			throw new NotFoundException('activity not found');
		}

		const oldImage = activity.imageUrl;
		const imageUrl = `/uploads/activities/${file.filename}`;

		let updatedImage;
		try{
			updatedImage = await this.prisma.activity.update(
				{
					where : {id : activityId},
					data : {
						imageUrl :imageUrl,
					},
					select :{
						id : true,
						imageUrl : true,
					},
				},
			);
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}

		if (oldImage)
		{
			try{
					const OldImagePath = this.getFullPath(oldImage);
					if (OldImagePath)
					{
						await this.removeFile(OldImagePath);
					}
			}

			catch(error)
			{
				console.error("Could not delete the previous activity image");
			}
		}
		return ({
			message : 'image uploaded successfully',
			updatedImage,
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

		const coverPath = this.getFullPath(activity.imageUrl);


		const apdated = await this.prisma.activity.update(
			{
				where : {
					id : activityId},
					data : {
						imageUrl : null,
					},
				},
		);
		if (coverPath)
		{
			await this.removeFile(coverPath);
		}

		return ({
			message : 'image removed successfully',
			apdated,
		});
	}
}
