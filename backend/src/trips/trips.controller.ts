import { Body, Controller, Post, Get, Param, Patch, Delete, Req, Query, ParseUUIDPipe} from '@nestjs/common';
import { CreateTripDto } from './dto/create-trip.dto';
import { TripsService } from './trips.service';
import { UpdateTripDto } from './dto/update-trip.dto';
import type {AuthenticatedRequest} from "../auth/authenticated-request.interface";
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BadRequestException , UseInterceptors, UploadedFile} from '@nestjs/common';
import { createFileInterceptor } from '../files/file-upload.interceptor';
import { PaginationQueryDto } from './dto/pagintaion.dto';




@Controller('trips')
@UseGuards(JwtAuthGuard)
export class TripsController {

	constructor( private readonly tripsService : TripsService) {}


	@Post()
	create(@Body() createTripDto : CreateTripDto,  @Req() request : AuthenticatedRequest ) {
		return this.tripsService.create(createTripDto, request.user!.id);
	}

	@Post(':id/cover')
	@UseInterceptors(
			createFileInterceptor('public/trip',
				['image/jpeg', 'image/png', 'image/webp',]
			)
		)
		uploadCover(@Param('id', ParseUUIDPipe) tripId : string,
					@UploadedFile() file: Express.Multer.File, @Req() request: AuthenticatedRequest)
		{
			if (!file)
			{
				throw new BadRequestException('Please select a file');
			}
			return this.tripsService.uploadCover(tripId, file, request.user!.id);
		}



	@Get()
	getTrips(@Query() pagination : PaginationQueryDto, @Req() request : AuthenticatedRequest) {
		return this.tripsService.findAll(request.user?.id,pagination.page, pagination.limit, pagination.category, pagination.scope, pagination.search);
	}

	@Get(':id')
	findOne(@Param('id', ParseUUIDPipe) id: string,@Req() request : AuthenticatedRequest) {
		return this.tripsService.findOne(id, request.user!.id);
	}

	@Patch(':id')
	update(@Param('id', ParseUUIDPipe) id : string, @Body() updateTripDto : UpdateTripDto, @Req() request : AuthenticatedRequest ) {
		return this.tripsService.update(id, updateTripDto, request.user!.id);
	}

	@Delete(':id')
	remove(@Param('id', ParseUUIDPipe) id : string, @Req() request : AuthenticatedRequest ) {
		return this.tripsService.remove(id, request.user!.id);
	}
	@Delete(':id/cover')
	removeCover(@Param('id', ParseUUIDPipe) tripId : string, @Req() request : AuthenticatedRequest)
	{
			return this.tripsService.removeCover(tripId, request.user!.id);
	}

	@Patch(':id/publish')
	async publishTrip(@Param('id',ParseUUIDPipe) id : string, @Req() request : AuthenticatedRequest ) {
		return this.tripsService.publishTrip(id, request.user!.id);
	}


}
