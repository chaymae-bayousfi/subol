import { Body, Controller, Post, Get, Param, Patch, Delete, Req} from '@nestjs/common';
import { CreateTripDto } from './dto/create-trip.dto';
import { TripsService } from './trips.service';
import { UpdateTripDto } from './dto/update-trip.dto';
import type {AuthenticatedRequest} from "../auth/authenticated-request.interface";
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('trips')
@UseGuards(JwtAuthGuard)
export class TripsController {

	constructor( private readonly tripsService : TripsService) {}


	@Post()
	create(@Body() createTripDto : CreateTripDto,  @Req() request : AuthenticatedRequest ) {
		return this.tripsService.create(createTripDto, request.user!.id);
	}

	@Get()
	getTrips() {
		return this.tripsService.findAll();
	}

	@Get(':id')
	findOne(@Param('id') id: string) {
		return this.tripsService.findOne(id);
	}

	@Patch(':id')
	update(@Param('id') id : string, @Body() updateTripDto : UpdateTripDto, @Req() request : AuthenticatedRequest ) {
		return this.tripsService.update(id, updateTripDto, request.user!.id);
	}

	@Delete(':id')
	remove(@Param('id') id : string, @Req() request : AuthenticatedRequest ) {
		return this.tripsService.remove(id, request.user!.id);
	}

}
