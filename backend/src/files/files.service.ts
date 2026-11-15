import { PrismaService } from '../prisma/prisma.service';
import { Injectable, ForbiddenException, NotFoundException, BadRequestException, StreamableFile} from '@nestjs/common';
import { unlink } from 'fs/promises';
import {readFile } from 'fs/promises';
import {basename, extname, join } from 'path';
import {createReadStream} from 'node:fs';
import {access, constants} from 'node:fs/promises';
import { PostsService } from './../posts/posts.service';


@Injectable()
export class FilesService {




	constructor(private readonly prisma : PrismaService,
				private readonly postsService : PostsService) {}

		private getFullPath(storagePath : string) : string {

			const allowedReps = ["/uploads/private/posts/","/uploads/private/chatImages/"];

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

		const  MAX_FILES_PER_POST = 5;

		const count = await this.prisma.file.count({where : {postId: postId}});

		if (count >= MAX_FILES_PER_POST)
		{
			await this.removeFile(file.path);
			throw new BadRequestException(`You cannot have more than ${MAX_FILES_PER_POST} files`);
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



	async	updateFile(postId : string, fileId : string, file : Express.Multer.File, requesterId : string)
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
		let oldFilePath;
		let updated;
		try{
			const post = await this.prisma.post.findUnique(
			{
				where : {id : postId},
				select : {
					id : true,
					authorId : true,
				},
			});

			if (!post)
			{
				throw new NotFoundException('Post  not found');
			}
			if (post.authorId !== requesterId)
			{
				throw new ForbiddenException('Only the post owner can update files to a his post');
			}

			const oldFile = await this.prisma.file.findFirst(
				{
					where : {
						postId : postId,
						id : fileId,
					},
				});
			if (!oldFile)
			{
				throw new NotFoundException('File not Found');
			}

			oldFilePath = this.getFullPath(oldFile.storagePath);

			updated = await this.prisma.file.update({
				where : {
					id : fileId,
				},
					data :{
						originalName : file.originalname,
						storedName : file.filename,
						storagePath : `/uploads/private/posts/${file.filename}`,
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
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}

		try {
			await this.removeFile(oldFilePath);
		}
		catch(error)
		{
			console.error('Could not delete the old file: ', error);
		}
		return ({
			message : 'File updated successfully',
			updated,
		});
	}


	async removeFileOfPost(fileId : string , postId : string , requesterId : string)
	{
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
			throw new NotFoundException('Post  not found');
		}
		if (post.authorId !== requesterId)
		{
			throw new ForbiddenException('Only the post owner can upload files to a his post');
		}

		const file = await this.prisma.file.findFirst(
			{
				where : {
					postId : postId,
					id : fileId,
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
			message : 'file removed successfully',
		});
	}



	async getPostFile(postId: string, fileId : string, requesterId : string)
	{

		await this.postsService.getPost(postId, requesterId);

		const file = await this.prisma.file.findFirst({
			where : {
				id : fileId,
				postId,
				messageId : null,
			},
		});
		if (!file)
		{
			throw new NotFoundException('File not Found');
		}

		return file;
	}

}
