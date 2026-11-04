import { CreateItineraryItemDto } from './dto/create-itinerary-item.dto';
import { UpdateItineraryItemDto } from './dto/update-itinerary-item.dto';
import { ItineraryService } from './itinerary.service';
import { Controller, Param } from '@nestjs/common';
import { Post , Body, Get, Patch} from '@nestjs/common';

@Controller('itinerary')
export class ItineraryController {

	constructor (private readonly itineraryService : ItineraryService) {}


	@Post()
	create(@Param(':id') tripid : string , @Body() createItineraryItemDto : CreateItineraryItemDto) {
		return this.itineraryService.create(tripid, createItineraryItemDto);
	}


	@Get()
	findAll(@Param('tripId') tripid : string) {
		return this.itineraryService.findAll(tripid);
	}


	@Get(':id')
	findOne(@Param('tripId') tripid : string, @Param('id') id : string) {
		return this.itineraryService.findOne(tripid, id);
	}

	// @Patch(':id')
	// update(@Param('tripId') tripId : string, @Param('id') id :string, @Body() updataData : UpdateItineraryItemDto) {
	// 	return this.itineraryService.update(tripId, id, updataData);
	// }

}
