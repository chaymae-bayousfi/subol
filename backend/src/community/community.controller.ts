import { CommunityService } from './community.service';
import { Controller, Req, Body, Post, Get, Param, Patch, Delete } from '@nestjs/common';
import { UseGuards } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCommunityDto } from './dto/create-community.dto';
import { UpdateCommunityDto } from './dto/update-community.dto';


@Controller('community')
@UseGuards(JwtAuthGuard)
export class CommunityController {

	constructor(private readonly communityService : CommunityService) {}


	@Post()
	create(@Body() data : CreateCommunityDto, @Req() request : AuthenticatedRequest) {
		return this.communityService.create(data, request.user!.id);
	}


	@Get()
	findAll(){
		return this.communityService.findAll();
	}


	@Get(':id')
	findOne(@Param('id') comId : string)
	{
		return this.communityService.findOne(comId);
	}

	@Patch(':id')
	update(@Param('id') commId : string, @Body() data : UpdateCommunityDto,@Req() request : AuthenticatedRequest) {
		return this.communityService.update(commId, data, request.user!.id);
	}

	@Delete(':id')
	remove(@Param('id') commId : string, @Req() requesterId : AuthenticatedRequest)
	{
		return this.communityService.remove(commId, requesterId.user!.id);
	}
}
