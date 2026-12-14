import { PostLikesService } from './post-likes.service';
import { Controller,Post, Delete,Param, Req, ParseUUIDPipe } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';

@Controller('post-likes')
@UseGuards(JwtAuthGuard)
export class PostLikesController {

	constructor (private readonly postLikesService : PostLikesService) {}

	@Post(':postId/like')
	likePost(@Param('postId', ParseUUIDPipe) postId : string, @Req() request : AuthenticatedRequest )
	{
		return this.postLikesService.likePost(postId, request.user!.id);
	}

	@Delete(':postId/like')
	unlikePost(@Param('postId', ParseUUIDPipe) postId : string, @Req() request : AuthenticatedRequest )
	{
		return this.postLikesService.unlikePost(postId, request.user!.id);
	}
}

