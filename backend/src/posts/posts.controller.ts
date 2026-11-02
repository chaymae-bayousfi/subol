import { Controller } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { Post, Body } from '@nestjs/common';

@Controller('posts')
export class PostsController {
	constructor ( private readonly postsService : PostsService) {}

	@Post()
	create(@Body() data : CreatePostDto)
	{
		return this.postsService.create(data);
	}
}
