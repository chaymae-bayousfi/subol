import { CommunityRequestStatus, CommunityRole } from './../generated/prisma/browser';
import { ForbiddenException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateCommunityDto } from './dto/create-community.dto';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateCommunityDto } from './dto/update-community.dto';
import { unlink } from 'fs/promises';
import { basename,extname, join } from 'path';


@Injectable()
export class CommunityService {

	constructor (private readonly prisma : PrismaService) {}


	async create(data: CreateCommunityDto, requesterId : string)
	{
		const community = await this.prisma.community.create({
			data:{
				name : data.name,
				description: data.description,
				creatorId : requesterId,

				members : {
					create: {
						userId : requesterId,
						role : CommunityRole.OWNER,
						status: CommunityRequestStatus.ACCEPTED,
						joinedAt : new Date(),
					},
				},
			},
			include : {
					members : true,
				}

		});

		return ({
			message : "Community created successefully",
			community,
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
	private getFullPath(storagePath : string) : string {
			if (!storagePath.startsWith('/uploads/public/community'))
				{
					throw new BadRequestException('Invalid cover path');
				}
					const filename = basename(storagePath);

					return join(process.cwd(), 'uploads', 'public','community', filename);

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



	async uploadCover(communityId : string, file : Express.Multer.File, requesterId : string)
	{
		try{
			await this.validateFileSignature(file);
		}
		catch(error)
		{
			await this.removeFile(file.path);
			throw error;
		}

		const community  = await this.prisma.community.findUnique(
			{
				where : {id : communityId},
				select : {
					id : true,
					creatorId : true,
					coverImageUrl : true,
				},
		});
		if (!community)
		{
			await this.removeFile(file.path);
			throw new NotFoundException('Community Not Found');
		}

		if (community.creatorId !== requesterId)
		{
			await this.removeFile(file.path);
			throw new ForbiddenException('Only the community owner can change or add a cover to the community');
		}

		const oldCover = community.coverImageUrl;
		const coverUrl = `/uploads/public/community/${file.filename}`;

		let updatedcover;
		try {
				updatedcover = await this.prisma.community.update(
				{
					where : {id : communityId},
					data :{
						coverImageUrl : coverUrl,
					},
					select : {
						id : true,
						coverImageUrl : true,
					},
				});
		}
		catch (error)
		{
			await this.removeFile(file.path);
			throw error;
		}

		if (oldCover)
		{
			try {

				const oldCoverPath = this.getFullPath(oldCover);
				await this.removeFile(oldCoverPath);
			}
			catch(error)
			{
				console.error("Could not delete the previous community cover");
			}
		}
		return ({
			message : 'Cover uploaded successfully',
			updatedcover,
		});
	}






	async findAll()
	{
		return await this.prisma.community.findMany(
			{
				select : {
					id : true,
					name : true,
					description : true,
					coverImageUrl : true,

					creator : {
						select : {
							id : true,
							profile : {
								select : {
									userName : true,
									avatarUrl : true,
								},
							},
						},
					},
					_count : {
					select : {
						members : {
						where : {
							status : CommunityRequestStatus.ACCEPTED,
						},
					},
					},
				},
			},


		});
	}

	async findOne(comId: string) {
		const community = await this.prisma.community.findUnique(
		{
			where : {
				id : comId
			},
			select: {
					name : true,
					description : true,
					coverImageUrl : true,

					creator : {
						select : {
							id : true,
							profile : {
								select : {
									userName : true,
									avatarUrl : true,
								},
							},
						},
					},
					members : {
						where : {
							status : CommunityRequestStatus.ACCEPTED,
						},
						include : {
							user : {
								select :
								{
									id : true,
									profile : {
										select :
										{
											userName : true,
											avatarUrl : true,
										},
									},
								},
							},
						},
					},
					_count : {
					select : {
						members : {
							where : {
								status : CommunityRequestStatus.ACCEPTED,
							},
						},
						posts: true,
						trips: true,
					},
				},
			},
		});

		if (!community)
		{
			throw new NotFoundException('Community not Found');
		}
		return community;
	}


	async update(commId : string, data : UpdateCommunityDto, requesterId	:string)
	{
		const community = await this.prisma.community.findUnique({where : {id : commId}});

		if (!community)
		{
			throw new NotFoundException('Community not Found');
		}

		if (community.creatorId !== requesterId)
		{
			throw new ForbiddenException('Your not allowed to update the community')
		}

		const updated = await this.prisma.community.update(
			{
				where : {id : commId},
				data : data,
			});

		return ({
			message : "Community updated successfully",
			updated,
		});
	}

	async remove(commId : string, requesterId	:string)
	{
		const community = await this.prisma.community.findUnique({where : {id : commId}});

		if (!community)
		{
			throw new NotFoundException('Community not Found');
		}

		if (community.creatorId !== requesterId)
		{
			throw new ForbiddenException('Your not allowed to remove  the community')
		}

		await this.prisma.community.delete(
			{where : {id : commId}});
		return ({
			message : "Community removed successfully",
		});
	}


	async removeCover(communityId : string, requesterId :string){
		const community = await this.prisma.community.findUnique({where : {id : communityId}});

		if (!community)
		{
			throw new NotFoundException('Community not Found');
		}

		if (community.creatorId !== requesterId)
		{
			throw new ForbiddenException('Your not allowed to remove  the community')
		}

		if (!community.coverImageUrl)
		{
			throw new BadRequestException('The community does not have a cover')
		}

		const coverPath = this.getFullPath(community.coverImageUrl);


		const apdated = await this.prisma.community.update(
			{
				where : {
					id : communityId},
					data : {
						coverImageUrl : null,
					},
				},
		);

		await this.removeFile(coverPath);

		return ({
			message : 'Cover removed successfully',
			apdated,
		});
	}
}
