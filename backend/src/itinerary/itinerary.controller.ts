import { CreateItineraryItemDto } from './dto/create-itinerary-item.dto';
import { UpdateItineraryItemDto } from './dto/update-itinerary-item.dto';
import { ItineraryService } from './itinerary.service';
import { Controller, Param, Delete, Req, ParseUUIDPipe, UseGuards ,Post , Body, Get, Patch } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from './../auth/authenticated-request.interface';


@Controller('trips/:tripId/itinerary')
@UseGuards(JwtAuthGuard)
export class ItineraryController {

	constructor (private readonly itineraryService : ItineraryService) {}


	@Post()
	create(@Param('tripId',ParseUUIDPipe) tripid : string , @Body() createItineraryItemDto : CreateItineraryItemDto, @Req() request : AuthenticatedRequest) {
		return this.itineraryService.create(tripid, createItineraryItemDto, request.user!.id);
	}


	@Get()
	findAll(@Param('tripId', ParseUUIDPipe) tripid : string, @Req() request : AuthenticatedRequest) {
		return this.itineraryService.findAll(tripid, request.user!.id);
	}


	@Get(':id')
	findOne(@Param('tripId', ParseUUIDPipe) tripid : string, @Param('id', ParseUUIDPipe) id : string, @Req() request : AuthenticatedRequest) {
		return this.itineraryService.findOne(tripid, id, request.user!.id);
	}

	@Patch(':id')
	update(@Param('tripId', ParseUUIDPipe) tripId : string, @Param('id', ParseUUIDPipe) id :string, @Body() updataData : UpdateItineraryItemDto,
		@Req() request : AuthenticatedRequest) {
		return this.itineraryService.update(tripId, id, updataData, request.user!.id);
	}

	@Delete(':id')
	remove(@Param('tripId', ParseUUIDPipe) tripId : string, @Param('id', ParseUUIDPipe) id :string, @Req() request : AuthenticatedRequest) {
		return this.itineraryService.remove(tripId, id, request.user!.id);
	}

}
