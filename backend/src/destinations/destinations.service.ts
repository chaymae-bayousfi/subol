import { PrismaService } from '../prisma/prisma.service';
import { Injectable, ForbiddenException, NotFoundException, BadRequestException} from '@nestjs/common';
import { unlink } from 'fs/promises';
import { basename, extname, join } from 'path';

@Injectable()
export class DestinationsService {

	constructor(private readonly prisma : PrismaService){}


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
		if (!storagePath.startsWith('/uploads/destinations/'))
		{
			throw new BadRequestException('Invalid destination path');
		}
		const filename = basename(storagePath);

		return join(process.cwd(), 'uploads', 'destinations', filename);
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

	async uploadimage(destinationId : string, file : Express.Multer.File)
	{
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}

		const destination = await this.prisma.destination.findUnique(
			{
				where : {id : destinationId},
				select : {
					mainImageUrl : true,
					createdBy : true,
				},
			});

		if (!destination)
		{
			await this.removeFile(file.path);
			throw new NotFoundException('Destination not found');
		}

		const oldImage = destination.mainImageUrl;
		const imageUrl = `/upload/destinations/${file.filename}`;

		let updatedImage;
		try{
			updatedImage = await this.prisma.destination.update(
				{
					where : {id : destinationId},
					data : {
						mainImageUrl :imageUrl,
					},
					select :{
						id : true,
						mainImageUrl : true,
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
					await this.removeFile(OldImagePath);
			}

			catch(error)
			{
				console.error("Could not delete the previous destination image");
			}
		}
		return ({
			message : 'image uploaded successfully',
			updatedImage,
		});
	}


	async addGalleryImage(destinationId : string, file : Express.Multer.File)
	{
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.removeFile(file.path);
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
			await this.removeFile(file.path);
			throw new NotFoundException('Destination not found');
		}
		try{

			const imageUrl = `/upload/destinations/${file.filename}`;

			const image = await this.prisma.$transaction(async (tx) => {
				const createdImage = await this.prisma.destinationImage.create(
				{
					data : {
						imageUrl,
						destinationId,
					},
				});

				if (!destination.mainImageUrl)
				{
					await this.prisma.destination.update(
						{
							where : {id : destinationId},
							data :
							{
								mainImageUrl : imageUrl,
							},
						});
				}
				return createdImage;
			});

			return ({
				message : 'image uploaded successfully',
				image,
			});
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}

	}
}
