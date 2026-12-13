
import { Injectable, BadRequestException } from '@nestjs/common';
import { unlink } from 'fs/promises';
import { basename, resolve, sep } from 'path';

@Injectable()
export class StorageService {

	private readonly allowedDirectories = [
		'public/trip',
		'public/destinations',
		'public/activities',
		'public/avatars',
		'private/posts',
		'private/trips',
	];

	getFullPath(storagePath: string): string | null
	{
		if (!storagePath) 
		{
			throw new BadRequestException('Invalid storage path');
		}
		if (storagePath.startsWith('https://') || storagePath.startsWith('http://')) 
		{
			return null;
		}
		if (!storagePath.startsWith('/uploads/')) 
		{
			throw new BadRequestException('Invalid storage path');
		}
		if (storagePath.startsWith('/uploads/trip/')) 
		{
			const filename = storagePath.slice('/uploads/trip/'.length);
			if (!filename ||
				filename !== basename(filename) ||
				filename === '.' ||
				filename === '..') 
			{
				throw new BadRequestException('Invalid trip cover filename');
			}
			return resolve(process.cwd(), 'uploads', 'public', 'trip', filename);
		}

		if (storagePath.startsWith('/uploads/avatars/')) 
		{
			const filename = storagePath.slice('/uploads/avatars/'.length);

			if (!filename ||
				filename !== basename(filename) ||
				filename === '.' ||
				filename === '..'
			) {
				throw new BadRequestException('Invalid avatar filename');
			}

			return resolve(
				process.cwd(),
				'uploads',
				'public',
				'avatars',
				filename,
			);
		}

		if (storagePath.startsWith('/uploads/destinations/')) 
		{
			const filename = storagePath.slice('/uploads/destinations/'.length);

			if (!filename ||
				filename !== basename(filename) ||
				filename === '.' ||
				filename === '..')
			{
				throw new BadRequestException('Invalid destination filename');
			}

			return resolve(
				process.cwd(),
				'uploads',
				'public',
				'destinations',
				filename,
			);
		}
		
		if (storagePath.startsWith('/uploads/activities/')) 
			{
				const filename = storagePath.slice('/uploads/activities/'.length);

				if (
					!filename ||
					filename !== basename(filename) ||
					filename === '.' ||
					filename === '..'
				) {
					throw new BadRequestException('Invalid activity filename');
				}

				return resolve(
					process.cwd(),
					'uploads',
					'public',
					'activities',
					filename,
				);
			}

		const relativePath = storagePath.slice('/uploads/'.length);
		const parts = relativePath.split('/');

		if (parts.length !== 3) 
		{
			throw new BadRequestException('Invalid storage path');
		}

		const directory = `${parts[0]}/${parts[1]}`;
		const filename = parts[2];

		if (!this.allowedDirectories.includes(directory)) 
		{
			throw new BadRequestException('Storage directory not allowed');
		}

		if (!filename ||
			filename !== basename(filename) ||
			filename === '.' ||
			filename === '..') 
		{
			throw new BadRequestException('Invalid filename');
		}

		const uploadsRoot = resolve(process.cwd(), 'uploads');
		const fullPath = resolve(uploadsRoot, relativePath);

		if (!fullPath.startsWith(uploadsRoot + sep)) 
		{
			throw new BadRequestException('Invalid storage path');
		}

		return fullPath;
	}

	async removeByStoragePath(storagePath: string): Promise<void> 
	{
		const fullPath = this.getFullPath(storagePath);

		try {
				if (fullPath)
				{
					await unlink(fullPath);
				}
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
				throw error;
			}
		}
	}

	async removeUploadedFile(filePath: string): Promise<void> 
	{
		if (!filePath) 
		{
			throw new BadRequestException('Invalid uploaded file path');
		}

		const uploadsRoot = resolve(process.cwd(), 'uploads');
		const fullPath = resolve(filePath);

		if (!fullPath.startsWith(uploadsRoot + sep)) 
		{
			throw new BadRequestException('Invalid uploaded file path');
		}

		const relativePath = fullPath.slice(uploadsRoot.length + 1);
		const parts = relativePath.split(sep);

		if (parts.length !== 3) 
		{
			throw new BadRequestException('Invalid uploaded file path');
		}

		const directory = `${parts[0]}/${parts[1]}`;

		if (!this.allowedDirectories.includes(directory)) 
		{
			throw new BadRequestException('Storage directory not allowed');
		}

		try {
			await unlink(fullPath);
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
				throw error;
			}
		}
	}
}
