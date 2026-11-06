import { PrismaService } from '../prisma/prisma.service';
import { Injectable, ForbiddenException, NotFoundException, BadRequestException} from '@nestjs/common';
import { CommunityRequestStatus, ParticipantStatus} from '../generated/prisma/enums';
import { unlink } from 'fs/promises';
import {readFile } from 'fs/promises';
import {extname } from 'path';


@Injectable()
export class FilesService {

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

	private async validateFileSignature(file  : Express.Multer.File)
	{
		const extension = extname(file.originalname).toLowerCase();

		const {fileTypeFromFile} = await import('file-type');

		const detectedType = await fileTypeFromFile(file.path);

		const allowedTypes: Record<string, string[]> = {
			'image/jpeg' : ['.jpg', '.jpeg'],
			'image/png' : ['.png'],
			'image/webp': ['.webp'],
			'application/pdf': ['.pdf'],
		};

		if (detectedType)
		{
			const allowedExtensions = allowedTypes[detectedType.mime];

			if (!allowedExtensions || !allowedExtensions.includes(extension)) {
				throw new BadRequestException('Invalid file format');
			}

			return detectedType.mime;
		}

		if (extension === '.txt')
		{
			const content = await readFile(file.path);

			try{
				new TextDecoder('utf-8', {fatal: true}).decode(content);
			}
			catch{
				throw new BadRequestException('Invalid text file');
			}

			if (content.includes(0))
			{
				throw new BadRequestException('Invalid text file');
			}
			return 'text/plain';

		}

		throw new BadRequestException('Unsupported or invalid file format');

	}


	async uploadFile(postId : string, requesterId : string, file : Express.Multer.File)
	{
		let verifiedMimeType : string;

		try{
			verifiedMimeType = await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}

		const post = await this.prisma.post.findUnique(
		{
			where : {id : postId},
			select : {
				id : true,
				authorId : true,
				trip : {
					select : {
						id : true,
						creatorId : true,
					},
				},
				community : {
					select : {
						id : true,
						creatorId : true,
					},
				},
			},
		});

		if (!post)
		{
			await this.removeFile(file.path);
			throw new NotFoundException('Post  not found');
		}
		if (post.authorId !== requesterId)
		{
			await this.removeFile(file.path);
			throw new ForbiddenException('Only the post owner can upload files to a his post');
		}

		const  MAX_FILES_PER_PASSWORD = 5;

		const count = await this.prisma.file.count({where : {postId: postId}});

		if (count >= MAX_FILES_PER_PASSWORD)
		{
			await this.removeFile(file.path);
			throw new BadRequestException(`You cannot have more than ${MAX_FILES_PER_PASSWORD} files`);
		}

		try {
			const savedFile = await this.prisma.file.create({
				data : {
					originalName : file.originalname,
					storedName : file.filename,
					storagePath : `posts/${file.path}`,
					mimeType : verifiedMimeType,
					fileSize : file.size,
					uploaderId : requesterId,
					postId : postId,
				},
				select :{
					id : true,
					originalName : true,
					fileSize : true,
					postId : true,
					uploaderId : true,
				},
			});

			return ({
				message : 'File uploaded successfully',
				savedFile
			});
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}
	}

}
