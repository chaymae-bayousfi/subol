import { PrismaService } from '../prisma/prisma.service';
import { Injectable, NotFoundException, ConflictException, BadRequestException} from '@nestjs/common';
import { extname } from 'path';
import { CreateDestinationDto } from './dto/create-destination.dto';
import { UpdateDestinationDto } from './dto/update-destination.dto';
import { Prisma } from '../generated/prisma/client';
import { StorageService } from '../storage/storage.service';
import { Region, Season } from '../generated/prisma/client';

@Injectable()
export class DestinationsService {

	constructor(private readonly prisma : PrismaService,
				private readonly storageService : StorageService){}

	async findAll(search?: string, page = 1, limit = 6, activity?:string, region?: string, season?: string, sortBy?: string,){

		const where: Prisma.DestinationWhereInput = {
			AND:[
				...(search
			?[{
				OR :[
					{name : {contains : search, mode : 'insensitive' as const}},
					{location : {contains : search, mode : 'insensitive' as const}},
					{category : {contains : search, mode : 'insensitive' as const}},
					{
						activities :{
							some : {
								activity : {
									name :{contains : search, mode : 'insensitive' as const},
								},
							},
						},
					},
				],
			}]
			: []),
			...(activity
			?[{
				activities:{
					some:{
						activity:{
							name:{equals: activity, mode: 'insensitive' as const},
						},
					},
				},
			}]
			:[]),
			...(region ?[{region: region as Region}] : []),
			...(season ?[{season: season as Season}] : []),
		],
	};
	const safePage = Math.max(1, page);
	const safeLimit = Math.min(50, Math.max(1, limit));
			const destinations = await this.prisma.destination.findMany({
				skip:(safePage-1)*safeLimit, 
				take:safeLimit,
				where,
				orderBy:
				sortBy === "name-asc"
				?{ name: "asc" }
				:sortBy === "name-desc"
				?{ name: "desc"}
				: [
					{createdAt: "desc"},
					{id: "asc"},
				],
			include:{
				activities:{
					include:{
						activity: true,
					},
				},
			},
		});
		const totalItems = await this.prisma.destination.count({
			where,
		});
		return{
		data: destinations.map((destination) => ({
				...destination,
				activities: destination.activities.map((item) => item.activity.name
			),
	})),
	totalItems,
	currentPage: safePage,
	totalPages: Math.ceil(totalItems / safeLimit),
};
	}

//change 
async findAllDestination()
	{
		
		const destinations = await this.prisma.destination.findMany(
			{
				include : {
					activities : {
						include : {
							activity : true,
						},
					},
				},
			});

			return destinations.map((destination) => ({
				...destination,
				activities: destination.activities.map((item) => ({
				...item.activity,
				})),
			}));
	}

	async findOne(id: string){
		const destination = await this.prisma.destination.findUnique({
			where: {
				id: id,
			},
			include:{
				activities:{
					include:{
						activity:true,
					},
				},
				images: true,
			},
		});
		if(!destination){
			throw new NotFoundException('Destination not found');
		}
		return {
			...destination,
			activities: destination.activities.map(
				(item) => item.activity.id
			),
		};
	}
	async createDestination(dto: CreateDestinationDto){
		const name = dto.name.trim();
		const existingDestination = await this.prisma.destination.findFirst({
			where:{
					name:{equals: name,mode: 'insensitive'},
					},
			})
			if(existingDestination){
				throw new ConflictException('a destination with this name already exists');
			}

		if(!dto.activities || dto.activities.length === 0){
			throw new BadRequestException('A destination must have at least one activity');
		}
		const activities = await this.prisma.activity.findMany({
			where:{
				id:{
					in:dto.activities ?? [],
				},
			},
			select: {
				id: true,
			},
		});
		if(dto.activities.length !== activities.length){
			throw new BadRequestException('one or more activities do not exist');
		}
		return this.prisma.destination.create({
			data: {
				name,
				description: dto.description,
				region: dto.region,
				location: dto.location,
				category: dto.category,
				season: dto.season,
				duration: dto.duration,
				difficulty: dto.difficulty,
				mainImageUrl: dto.mainImageUrl,
				latitude: dto.latitude,
				longitude: dto.longitude,
			activities: {
				create: activities.map((activity) => ({
					activity: {
						connect: { id: activity.id },
					},
				})),
			},
		},
		});
	}
	async updateDestination(destinationid:string, dto: UpdateDestinationDto){
		return this.prisma.$transaction(async(tx) => {
			const destination = await tx.destination.findUnique({
			where:{ id: destinationid}
		});
			if(!destination){
				throw new NotFoundException('Destination Not Found');
			}
			const name = dto.name?.trim();
		if(name){
			const existingDestination = await tx.destination.findFirst({
				where:{
					name:{equals: name, mode: 'insensitive'},
					id:{not: destinationid},
				},
			});
			if(existingDestination){
				throw new ConflictException('a destination with this name already exists');
			}
		}
			const { activities, ...destinationData } = dto;
			if(activities !== undefined){
				if(activities.length === 0){
					throw new BadRequestException('A destination must have at least one activity');
				}
			const newActivities = await tx.activity.findMany({
				where:{
					id: {
						in: activities,
					},
				},
				select:{ id: true},
			});
			if(activities.length !== newActivities.length){
				throw new BadRequestException('one or more activities do not exist');
			}
			
				await tx.destinationActivity.deleteMany({
					where: {
						destinationId: destinationid

					}

			});
			await tx.destinationActivity.createMany({
				data: newActivities.map((activity) => ({
					destinationId: destinationid,
					activityId: activity.id,

				}
			)),
			});
			}
			return await tx.destination.update({
			where:{id:destinationid},
			data:{
				...destinationData,
				name,
			}
		});
	},
	{
		isolationLevel:Prisma.TransactionIsolationLevel.Serializable,
	},
);
}
		async deleteDestination(destinationid: string){
			const deletedImages = await this.prisma.$transaction(async(tx) =>{
				const destination = await tx.destination.findUnique({
					where:{ id: destinationid},
					include: {
						images:{
							select: {imageUrl: true},
							},
						},
				});
				if(!destination){
					throw new NotFoundException('Destination Not Found');
				}
				const tripCount = await tx.trip.count({
					where: {mainDestinationId: destinationid},
				});
				const itineraryCount = await tx.itineraryItem.count({
					where: {destinationId: destinationid},
				});
				if(tripCount > 0 || itineraryCount > 0){
					throw new BadRequestException(`this destination is used by ${tripCount} trips and ${itineraryCount} intinerary items`);
				}
				await tx.destinationActivity.deleteMany({
					where: {
						destinationId: destinationid
					}
				});
				await tx.destination.delete({
					where: {id: destinationid}
				});
				return[
					destination.mainImageUrl,
					...destination.images.map((image) => image.imageUrl),
				];
			},
			{
				isolationLevel:Prisma.TransactionIsolationLevel.Serializable,
			});
		for(const imageUrl of new Set (deletedImages)){
			if(imageUrl){
				await this.storageService.removeByStoragePath(imageUrl);
			}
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

	async uploadimage(destinationId : string, file : Express.Multer.File)
	{
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw error;
		}

		const destination = await this.prisma.destination.findUnique(
			{
				where : {id : destinationId},
				select : {
					mainImageUrl : true,
				},
			});

		if (!destination)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw new NotFoundException('Destination not found');
		}

		const oldImage = destination.mainImageUrl;
		const imageUrl = `/uploads/destinations/${file.filename}`;

		let updatedImage;
		try{
			updatedImage = await this.prisma.destination.updateMany(
				{
					where : {
						id : destinationId,
						mainImageUrl: oldImage,
					},
					data : {
						mainImageUrl :imageUrl,
					},
				},
			);
			if (updatedImage.count !== 1) 
			{
				throw new ConflictException('The destination image was changed by another request. Please try again.');
			}
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw error;
		}
		const updatedDestination = await this.prisma.destination.findUnique({
				where: { id: destinationId },
				select: {
					id: true,
					mainImageUrl: true,
				},
			});

		if (!updatedDestination) 
		{
			throw new NotFoundException('Destination not found');
		}

		if (oldImage)
		{
			try{
					const galleryImage = await this.prisma.destinationImage.findFirst(
						{
							where : {
								destinationId : destinationId,
								imageUrl : oldImage,
							},
							select :{
								id : true
							},
						});
					if (!galleryImage){
						await this.storageService.removeByStoragePath(oldImage);
					}
			}
			catch(error)
			{
				console.error("Could not delete the previous destination image: ", error);
			}
		}
		return ({
			message : 'image uploaded successfully',
			updatedImage : updatedDestination,
		});
	}


	async addGalleryImage(destinationId : string, file : Express.Multer.File)
	{
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw error;
		}
		const imageUrl = `/uploads/destinations/${file.filename}`;
		
		try{
				const image = await this.prisma.$transaction(async (tx) => {
				
				const destination = await tx.destination.findUnique(
					{
						where : {id : destinationId},
						select : {
							id : true,
							mainImageUrl : true,
						},
					});

				if (!destination)
				{
					throw new NotFoundException('Destination not found');
				}
				const galleryCount = await tx.destinationImage.count({
					where: {
						destinationId,
					},
				});

				if (galleryCount >= 5) 
				{
					throw new BadRequestException('A destination gallery can contain a maximum of 5 images');
				}


				const createdImage = await tx.destinationImage.create(
				{
					data : {
						imageUrl,
						destinationId,
					},
				});

				if (!destination.mainImageUrl)
				{
					await tx.destination.updateMany(
						{
							where : {
								id : destinationId,
								mainImageUrl : null,
							},
							data :
							{
								mainImageUrl : imageUrl,
							},
						});
				}
				return createdImage;
				},
				{
					isolationLevel : Prisma.TransactionIsolationLevel.Serializable,
				},
			);

			return ({
				message : 'image uploaded successfully',
				image,
			});
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			if (error instanceof Prisma.PrismaClientKnownRequestError && (error.code === 'P2034' || error.code ===  'P2002')) 
			{
				throw new ConflictException('The destination gallery was modified by another request. Please try again.');
			}
			throw error;
		}
	}

	async updateImageFromGallery(destinationId : string, imageId : string,file : Express.Multer.File){
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw error;
		}

		const destination = await this.prisma.destination.findUnique(
			{
				where : {id : destinationId},
				select : {
					id : true,
					mainImageUrl : true,
				},
			});

		if (!destination)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw new NotFoundException('Destination not found');
		}

			const oldImage = await this.prisma.destinationImage.findFirst(
			{
				where : {
					destinationId : destinationId,
					id : imageId,
				},
			});
		if (!oldImage)
		{
			await this.storageService.removeUploadedFile(file.path);
			throw new BadRequestException('Image not found on the gallery of the destination');
		}

		const newImageUrl = `/uploads/destinations/${file.filename}`;

		let updatedImage;
		try {
			updatedImage = await this.prisma.$transaction(async (tx) => {
				const updated = await tx.destinationImage.updateMany({
					where : {
						id : imageId,
						destinationId : destinationId,
						imageUrl : oldImage.imageUrl,
					},
					data : {
						imageUrl : newImageUrl,
					},
				});

				if (updated.count !== 1)
				{
					throw new ConflictException('This gallery image was changed by another request. Please try again.');
				}

				await tx.destination.updateMany({
					where : {
						id : destinationId,
						mainImageUrl : oldImage.imageUrl,
					},
					data : {
						mainImageUrl : newImageUrl,
					},
				});

				const updatedGalleryImage = await tx.destinationImage.findUnique({
					where: { id: imageId },
				});

				if (!updatedGalleryImage) {
					throw new NotFoundException('Gallery image not found');
				}
				return updatedGalleryImage;
			},
			{
				isolationLevel : Prisma.TransactionIsolationLevel.Serializable,
			});
		}
		catch(error)
		{
			await this.storageService.removeUploadedFile(file.path);
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') 
			{
				throw new ConflictException(
					'The gallery image was modified by another request. Please try again.',
				);
			}
			throw error;
		}
		const isStillMainImage = await this.prisma.destination.findFirst({
			where: {
				id: destinationId,
				mainImageUrl: oldImage.imageUrl,
			},
			select: {
				id: true,
			},
		});

		if (!isStillMainImage) {
			try {
				await this.storageService.removeByStoragePath(oldImage.imageUrl);
			} catch (error) {
				console.error('Could not remove the previous gallery image:', error);
			}
		}
		return ({
			message : 'image updated successfully',
			updatedImage,
		});
	}




	async removeImage(destinationId : string)
	{
		const destination = await this.prisma.destination.findUnique({where : {id : destinationId}});

		if (!destination)
		{
			throw new NotFoundException('destination not Found');
		}

		if (!destination.mainImageUrl)
		{
			throw new BadRequestException('The destination does not have a main image')
		}

		const oldImage = destination.mainImageUrl;

		const result = await this.prisma.$transaction(async (tx) => {
			await tx.destination.update({
			where : {
					id : destinationId},
					data : {
						mainImageUrl : null,
					},
			});

			const galleryImage = await tx.destinationImage.findFirst(
				{
					where : {
					destinationId : destinationId,
					imageUrl : oldImage,
				},
				select : {
					id : true,
				},
			});

			return {
				stillUsedINGallery : galleryImage !== null,
			};
		});

		if (!result.stillUsedINGallery)
		{
			try{
				await this.storageService.removeByStoragePath(oldImage);
			}catch(error)
			{
				console.error('Could not delete the destination main image:', error);
			}
		}
		return ({
			message : 'Main image removed successfully',
			mainImageUrl : null,
		});
	}

	async removeImageFromGallery(destinationId : string, imageId : string)
	{
		const destination = await this.prisma.destination.findUnique({where : {id : destinationId}});

		if (!destination)
		{
			throw new NotFoundException('destination not Found');
		}
		const image = await this.prisma.destinationImage.findFirst(
			{
				where : {
					destinationId : destinationId,
					id : imageId,
				},
			});
		if (!image)
		{
			throw new BadRequestException('Image not found on the gallery of the destination');
		}

		const updateImageMain = await this.prisma.$transaction(async (tx) => {

			const  destination = await tx.destination.findUnique({
				where : {id : destinationId},
				select : {mainImageUrl : true},
			});
			if (!destination)
			{
				throw new NotFoundException('destination not Found');
			}
			let newMainImageUrl = destination.mainImageUrl ? destination.mainImageUrl : null;

			//find another image to be the main image

			if (newMainImageUrl === image.imageUrl)
			{
				const anotherImage = await tx.destinationImage.findFirst(
					{
						where : {
							destinationId : destinationId,
							id : {not: imageId},
						},
					});

				newMainImageUrl = anotherImage?.imageUrl ? anotherImage.imageUrl : null;

				await tx.destination.update( {
					where : { id : destinationId},
					data : {
						mainImageUrl : newMainImageUrl,
					},
				});
			}

			await tx.destinationImage.delete({
				where : {id : imageId},
			});

			return newMainImageUrl;
		});
		const isStillMainImage = await this.prisma.destination.findFirst({
			where: {
				id: destinationId,
				mainImageUrl: image.imageUrl,
			},
			select: {
				id: true,
			},
		});

		if (!isStillMainImage) {
			try {
				await this.storageService.removeByStoragePath(image.imageUrl);
			} catch (error) {
				console.error('Could not delete the destination gallery image:', error);
			}
		}

		return ({
			message :'Gallery image removed successfully',
			mainImageUrl : updateImageMain,
		});
	}

}
