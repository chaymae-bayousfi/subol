import { CreateItineraryItemDto } from './dto/create-itinerary-item.dto';
import { UpdateItineraryItemDto } from './dto/update-itinerary-item.dto';
import { ItineraryService } from './itinerary.service';
import { Controller, Param, Delete, Req } from '@nestjs/common';
import { Post , Body, Get, Patch} from '@nestjs/common';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';


@Controller('trips/:tripId/itinerary')
@UseGuards(JwtAuthGuard)
export class ItineraryController {

	constructor (private readonly itineraryService : ItineraryService) {}


	@Post()
	create(@Param('tripId') tripid : string , @Body() createItineraryItemDto : CreateItineraryItemDto, @Req() request : AuthenticatedRequest) {
		return this.itineraryService.create(tripid, createItineraryItemDto, request.user!.id);
	}


	@Get()
	findAll(@Param('tripId') tripid : string) {
		return this.itineraryService.findAll(tripid);
	}


	@Get(':id')
	findOne(@Param('tripId') tripid : string, @Param('id') id : string) {
		return this.itineraryService.findOne(tripid, id);
	}

	@Patch(':id')
	update(@Param('tripId') tripId : string, @Param('id') id :string, @Body() updataData : UpdateItineraryItemDto,
		@Req() request : AuthenticatedRequest) {
		return this.itineraryService.update(tripId, id, updataData, request.user!.id);
	}

	@Delete(':id')
	remove(@Param('tripId') tripId : string, @Param('id') id :string, @Req() request : AuthenticatedRequest) {
		return this.itineraryService.remove(tripId, id, request.user!.id);
	}

}
