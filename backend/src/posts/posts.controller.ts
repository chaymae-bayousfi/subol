import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import {  Controller, UseGuards ,Post, Body, Req, Get,Param, Patch, Delete } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { UpdatePostDto } from './dto/update-post.dto';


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
	getFeedPosts(@Req() request : AuthenticatedRequest)
	{
		return this.postsService.getFeedPosts(request.user!.id);
	}

	@Get('personnal')
	getPersonalPosts(@Req() request : AuthenticatedRequest)
	{
		return this.postsService.getPersonalPosts(request.user!.id);
	}

	@Get('community/:communityId')
	getCommunityPosts(@Param('communityId') communityId : string, @Req()  request : AuthenticatedRequest)
	{
		return this.postsService.getCommunityPosts(communityId, request.user!.id);
	}

	@Get('trip/:tripId')
	getTripPosts(@Param('tripId') tripId : string, @Req()  request : AuthenticatedRequest)
	{
		return this.postsService.getTripPosts(tripId, request.user!.id);
	}

	// this is for the post of the user in general
	@Get('user/:userId')
	getPostsOfUser(@Param('userId') userId : string, @Req() request : AuthenticatedRequest)
	{
		return this.postsService.getPostsOfUser(userId, request.user!.id);
	}

	@Get('trip/:tripId/:userId')
	getPostsOfUserInTrip(@Param('tripId') tripId : string, @Param('userId') userId : string, @Req()  request : AuthenticatedRequest)
	{
		return this.postsService.getPostsOfUserInTrip(tripId, userId, request.user!.id);
	}


	@Get('community/:communityId/:userId')
	getPostsOfUserInCommunity(@Param('communityId') communityId : string, @Param('userId') userId : string, @Req()  request : AuthenticatedRequest)
	{
		return this.postsService.getPostsOfUserInCommunity(communityId, userId, request.user!.id);
	}

	@Get(':postId')
	getPost(@Param('postId') postId : string, @Req()  request : AuthenticatedRequest)
	{
		return this.postsService.getPost(postId, request.user!.id);
	}

	@Patch(':postId')
	updatePost(@Param('postId') postId : string, @Req()  request : AuthenticatedRequest, @Body() updataData : UpdatePostDto)
	{
		return this.postsService.updatePost(postId, request.user!.id, updataData);
	}

	@Delete(':postId')
	removePost(@Param('postId') postId : string, @Req()  request : AuthenticatedRequest)
	{
		return this.postsService.removePost(postId, request.user!.id);
	}
}
