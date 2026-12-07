import { PostCommentsService } from './post-comments.service';
import { Controller, Param, Post, Req, Get, Body , Patch, Delete, Query} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { CreateCommentDto } from './dto/create-post-comment.dto';
import { UpdateCommentDto } from './dto/update-post-comment.dto';
import { CursorPaginationQueryDto } from './dto/cursor-pagination.dto';

@Controller('posts')
@UseGuards(JwtAuthGuard)
export class PostCommentsController {
	constructor ( private readonly postCommentsService : PostCommentsService) {}

	@Post(':postId/comments')
	createComment(@Param('postId') postId : string, @Req() request :AuthenticatedRequest, @Body() data : CreateCommentDto)
	{
		return this.postCommentsService.createComment(postId, request.user!.id, data);
	}

	@Get(':postId/comments')
	getComments(@Param('postId') postId : string, @Req() request :AuthenticatedRequest, @Query() pagination: CursorPaginationQueryDto)
	{
		return this.postCommentsService.getComments(postId, request.user!.id, pagination.cursor, pagination.limit);
	}

	@Get(':postId/comments/:commentId')
	getComment(@Param('postId') postId : string, @Param('commentId') commentId : string, @Req() request :AuthenticatedRequest)
	{
		return this.postCommentsService.getComment(postId, commentId, request.user!.id);
	}

	@Patch(':postId/comments/:commentId')
	updateComment(@Param('postId') postId : string, @Param('commentId') commentId : string, @Req() request :AuthenticatedRequest, @Body() data : UpdateCommentDto)
	{
		return this.postCommentsService.updateComment(postId, commentId, request.user!.id, data);
	}

	@Delete(':postId/comments/:commentId')
	removeComment(@Param('postId') postId : string, @Param('commentId') commentId : string, @Req() request :AuthenticatedRequest)
	{
		return this.postCommentsService.removeComment(postId, commentId, request.user!.id);
	}
}
