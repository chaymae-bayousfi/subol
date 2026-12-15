import { PrismaService } from '../prisma/prisma.service';
import { Injectable, NotFoundException, BadRequestException, StreamableFile, ConflictException} from '@nestjs/common';
import { unlink } from 'fs/promises';
import {readFile } from 'fs/promises';
import {basename, extname, join } from 'path';
import {createReadStream} from 'node:fs';
import {access, constants} from 'node:fs/promises';
import { PostsService } from './../posts/posts.service';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class FilesService {




	constructor(private readonly prisma : PrismaService,
				private readonly postsService : PostsService) {}




	@Cron(CronExpression.EVERY_DAY_AT_3AM)
		async cleanupTemporaryFiles()
	{
		// for files  older than 24 hours
		const expirationDate = new Date(
			Date.now() - 24 * 60 * 60 * 1000,
		);

		//finding files that are not attached to anything
		const temporaryFiles = await this.prisma.file.findMany({
			where: {
			postId: null,
			messageId: null,
			createdAt: {
				lt: expirationDate,
			},
			},
			select: {
			id: true,
			storagePath: true,
			},
		});

		for (const file of temporaryFiles)
		{
			try
			{
				const deleted = await this.prisma.file.deleteMany({
					where: {
						id: file.id,
						postId: null,
						messageId: null,
					},
			});

			if (deleted.count === 1) {
					const filePath = this.getFullPath(file.storagePath);
				await this.removeFile(filePath);
			}
			} catch (error)
			{
				console.error(`Could not clean up temporary file ${file.id}:`, error,);
			}
		}
	}


		private getFullPath(storagePath : string) : string {

			const allowedReps = ["/uploads/private/posts/"];

			const directory = allowedReps.find((path) => storagePath.startsWith(path));

			if (!directory)
			{
				throw new BadRequestException('Invalid file path');
			}

			const fileName = storagePath.slice(directory.length);

			if (!fileName || fileName !== basename(storagePath) || fileName === '.' || fileName === '..')
			{
				throw new BadRequestException('Invalid filename');
			}

			const filename = basename(storagePath);

			return join(process.cwd(), 'uploads',directory.replace('/uploads/', '').replace(/\$/, ''), filename);
		}


		async streamFile(storagePath : string, mimeType : string)
		{
			const filePath = this.getFullPath(storagePath);

			try{
				await access(filePath, constants.R_OK);
			}
			catch{
				throw new NotFoundException('File not found');
			}


			return new StreamableFile(createReadStream(filePath), {
				type : mimeType,
				disposition: 'inline'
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


	async uploadFile(requesterId : string, file : Express.Multer.File)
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


		try {
			const savedFile = await this.prisma.file.create({
				data : {
					originalName : file.originalname,
					storedName : file.filename,
					storagePath : `/uploads/private/posts/${file.filename}`,
					mimeType : verifiedMimeType,
					fileSize : file.size,
					uploaderId : requesterId,
					postId : null,
					messageId : null,

				},
				select :{
					id: true,
					originalName: true,
					storedName: true,
					fileSize: true,
					mimeType: true,
					postId: true,
					messageId: true,
					uploaderId: true,
					createdAt: true,
				},
			});

			return ({
				savedFile
			});
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}
	}



	async updateFile(fileId: string,file: Express.Multer.File, requesterId: string)
	{
		let verifiedMimeType: string;

		try {
			verifiedMimeType = await this.validateFileSignature(file);
		} catch (error) {
			await this.removeFile(file.path);
			throw error;
		}

		let oldFilePath: string;

		try {
			const oldFile = await this.prisma.file.findFirst({
				where: {
					uploaderId: requesterId,
					id: fileId,
					postId: null,
					messageId: null,
				},
			});

			if (!oldFile) 
			{
				throw new NotFoundException('File not Found');
			}

			oldFilePath = this.getFullPath(oldFile.storagePath);

			const { count } = await this.prisma.file.updateMany({
				where: {
					id: fileId,
					uploaderId: requesterId,
					postId: null,
					messageId: null,
					storagePath: oldFile.storagePath,
				},
				data: {
					originalName: file.originalname,
					storedName: file.filename,
					storagePath: `/uploads/private/posts/${file.filename}`,
					mimeType: verifiedMimeType,
					fileSize: file.size,
				},
			});

			if (count !== 1) 
			{
				throw new ConflictException('This file was changed or attached at the same time, please try again');
			}
		} catch (error) {
			await this.removeFile(file.path);
			throw error;
		}

		try {
			await this.removeFile(oldFilePath);
		} catch (error) {
			console.error('Could not delete the old file:', error);
		}

		const updated = await this.prisma.file.findUnique({
			where: {
				id: fileId,
			},
			select: {
				id: true,
				originalName: true,
				storedName: true,
				storagePath: true,
				mimeType: true,
				fileSize: true,
				postId: true,
				messageId: true,
				uploaderId: true,
				updatedAt: true,
			},
		});

		return {
			message: 'File updated successfully',
			updated,
		};
	}


	async removeTempFile(fileId: string, requesterId: string) 
	{
		const file = await this.prisma.file.findFirst({
			where: {
				id: fileId,
				uploaderId: requesterId,
				postId: null,
				messageId: null,
			},
			select: {
				storagePath: true,
			},
		});

		if (!file)
		{
			throw new NotFoundException('File not Found');
		}

		const filePath = this.getFullPath(file.storagePath);

		const { count } = await this.prisma.file.deleteMany({
			where: {
				id: fileId,
				uploaderId: requesterId,
				postId: null,
				messageId: null,
			},
		});

		if (count !== 1) {
			throw new NotFoundException('File not Found');
		}

		try {
			await this.removeFile(filePath);
		} catch (error) {
			console.error('Could not delete the temporary file:', error);
		}
		return {
			message: 'temp file removed successfully',
		};
	}

	async getPostFile(postId : string,fileId : string, requesterId : string)
	{

		await this.postsService.getPost(postId, requesterId);

		const file = await this.prisma.file.findFirst({
			where : {
				id : fileId,
				postId : postId,
				messageId : null,
			},
		});
		if (!file)
		{
			throw new NotFoundException('File not Found');
		}

		return file;
	}



	async removePostFile(postId : string, fileId : string , requesterId : string)
	{
		const post = await this.prisma.post.findUnique({
			where : {id : postId},
			select : {author : true},
		});

		if (!post)
		{
			throw new NotFoundException('Post not found');
		}

		const file = await this.prisma.file.findFirst(
		{
			where : {
				id : fileId,
				uploaderId : requesterId,
				postId : postId,
				messageId : null,
			},
		});


		if (!file)
		{
			throw new NotFoundException('File not Found');
		}

		const filePath = this.getFullPath(file.storagePath);
		await this.prisma.file.delete({where : {id : fileId}});
		try {
			await this.removeFile(filePath);
		}
		catch(error)
		{
			console.error('Could not delete the old file: ', error);
		}

		return ({
			message : 'post file removed successfully',
		});
	}

}
