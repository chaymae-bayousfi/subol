import { PrismaService } from '../prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {

	constructor ( private readonly prisma : PrismaService) {}

	async create(data : CreatePostDto)
	{
		await this.prisma.post.create(
			{
				data : {...data},
			})
	}


}
