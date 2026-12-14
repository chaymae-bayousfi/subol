import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import {  Controller, UseGuards ,Post, Body, Req, Get,Param, Patch, Delete, Query, ParseUUIDPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { UpdatePostDto } from './dto/update-post.dto';
import { CursorPaginationQueryDto } from './dto/cursor-pagination-query.dto';

@Controller('posts')
@UseGuards(JwtAuthGuard)
export class PostsController {
	constructor ( private readonly postsService : PostsService) {}

	@Post()
	create(@Body() data : CreatePostDto, @Req()  request : AuthenticatedRequest)
	{
		return this.postsService.create(data, request.user!.id);
	}


	@Get()
	getFeedPosts(@Req() request : AuthenticatedRequest, @Query() pagination : CursorPaginationQueryDto)
	{
		return this.postsService.getFeedPosts(request.user!.id, pagination.cursor, pagination.limit);
	}

	@Get('personnal')
	getPersonalPosts(@Req() request : AuthenticatedRequest, @Query() pagination : CursorPaginationQueryDto)
	{
		return this.postsService.getPersonalPosts(request.user!.id, pagination.cursor, pagination.limit);
	}


	@Get('trip/:tripId')
	getTripPosts(@Param('tripId',ParseUUIDPipe) tripId : string, @Req()  request : AuthenticatedRequest, @Query() pagination : CursorPaginationQueryDto)
	{
		return this.postsService.getTripPosts(tripId, request.user!.id, pagination.cursor, pagination.limit);
	}

	// this is for the post of the user in general in his profile page
	@Get('user/:userId')
	getPostsOfUser(@Param('userId', ParseUUIDPipe) userId : string, @Req() request : AuthenticatedRequest, @Query() pagination : CursorPaginationQueryDto)
	{
		return this.postsService.getPostsOfUser(userId, request.user!.id, pagination.cursor, pagination.limit);
	}

	@Get('trip/:tripId/:userId')
	getPostsOfUserInTrip(@Param('tripId', ParseUUIDPipe) tripId : string, @Param('userId', ParseUUIDPipe) userId : string, @Req()  request : AuthenticatedRequest, @Query() pagination : CursorPaginationQueryDto)
	{
		return this.postsService.getPostsOfUserInTrip(tripId, userId, request.user!.id, pagination.cursor, pagination.limit);
	}


	@Get(':postId')
	getPost(@Param('postId', ParseUUIDPipe) postId : string, @Req()  request : AuthenticatedRequest)
	{
		return this.postsService.getPost(postId, request.user!.id);
	}

	@Patch(':postId')
	updatePost(@Param('postId',ParseUUIDPipe) postId : string, @Req()  request : AuthenticatedRequest, @Body() updataData : UpdatePostDto)
	{
		return this.postsService.updatePost(postId, request.user!.id, updataData);
	}

	@Delete(':postId')
	removePost(@Param('postId', ParseUUIDPipe) postId : string, @Req()  request : AuthenticatedRequest)
	{
		return this.postsService.removePost(postId, request.user!.id);
	}
}
