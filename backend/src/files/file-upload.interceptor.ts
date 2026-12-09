import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { extname, join } from 'path';
import { mkdirSync } from 'fs';
import { FileInterceptor } from '@nestjs/platform-express';
import { BadRequestException } from '@nestjs/common';


export function createFileInterceptor(
	folder: string,
	allowedTypes: string[],)
	{
		const uploadDirectory = join(process.cwd(), 'uploads', folder);

		mkdirSync(uploadDirectory, {recursive: true});
		return FileInterceptor('file', {
			storage: diskStorage({
				destination : uploadDirectory,
				filename : (_req, file, callback) => {
					const extension = extname(file.originalname).toLowerCase();
					callback(null, `${randomUUID()}${extension}`);
				},
			}),
			limits : {
				fileSize: 5 * 1024 * 1024,
			},
			fileFilter: (_req, file, callback) => {
				if (!allowedTypes.includes(file.mimetype)) {
					return callback(
						new BadRequestException('Unsupported file type'), false,
					);
				}

				callback(null, true);
			},
		});
	}
