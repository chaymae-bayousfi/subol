import { CommunityRequestStatus, CommunityRole } from './../generated/prisma/browser';
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCommunityDto } from './dto/create-community.dto';
import { PrismaService } from '../prisma/prisma.service';
import { incidentEdges } from 'effect/Graph';
import { UpdateCommunityDto } from './dto/update-community.dto';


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

}
