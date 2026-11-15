import { PrismaService } from '../prisma/prisma.service';
import { Injectable, ForbiddenException, NotFoundException, BadRequestException} from '@nestjs/common';
import { unlink } from 'fs/promises';
import { basename, extname, join } from 'path';

@Injectable()
export class ActivityService {


	constructor(private readonly prisma : PrismaService) {}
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
		if (!storagePath.startsWith('/uploads/public/activities/'))
		{
			throw new BadRequestException('Invalid activity path');
		}
		const filename = basename(storagePath);

		return join(process.cwd(), 'uploads', 'public', 'activities', filename);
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
		const imageUrl = `/uploads/public/activities/${file.filename}`;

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
					await this.removeFile(OldImagePath);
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

		await this.removeFile(coverPath);

		return ({
			message : 'image removed successfully',
			apdated,
		});
	}
}
