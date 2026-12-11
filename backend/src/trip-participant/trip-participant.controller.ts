
import { Controller, Delete, UseGuards } from '@nestjs/common';
import { Post, Param , Get, Body, Patch, Req, ParseUUIDPipe} from '@nestjs/common';
import {TripParticipantService} from "./trip-participant.service";
import { UpdateTripParticipantDto } from './dto/update-trip-participant.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';

@Controller('/trips/:tripId/participants')
@UseGuards(JwtAuthGuard)
export class TripParticipantController {

	constructor (private readonly tripParticipantService : TripParticipantService) {

	}

	@Post()
	requestToJoin(@Param('tripId', ParseUUIDPipe) tripId : string, @Req() request : AuthenticatedRequest)
	{
		return this.tripParticipantService.requestToJoin(tripId, request.user!.id);
	}

	@Get()
	listParticipants(@Param('tripId',ParseUUIDPipe) tripId : string)
	{
		return this.tripParticipantService.listParticipants(tripId);
	}

	@Get('requests')
	listPendingRequest(@Param('tripId', ParseUUIDPipe) tripId : string,  @Req() request : AuthenticatedRequest) {

		return this.tripParticipantService.listPendingRequest(tripId, request.user!.id);
	}

	@Patch(':userId')
	updateRequest(@Param('tripId',ParseUUIDPipe) tripId : string,
				@Param('userId',ParseUUIDPipe) userId : string, @Req() request : AuthenticatedRequest, @Body() updataData : UpdateTripParticipantDto)
	{
		return this.tripParticipantService.treatRequest(tripId, userId, request.user!.id, updataData);
	}

	@Delete(':userId')
	removeParticipant(@Param('tripId', ParseUUIDPipe) tripId : string,@Param('userId',ParseUUIDPipe) userId: string,  @Req() request : AuthenticatedRequest)
	{
		return this.tripParticipantService.removeParticipants(tripId, userId, request.user!.id);
	}

}
