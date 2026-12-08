
import { Controller, Delete, Query, UseGuards } from '@nestjs/common';
import { Post, Param , Get, Body, Patch, Req} from '@nestjs/common';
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
	requestToJoin(@Param('tripId') tripId : string, @Req() request : AuthenticatedRequest)
	{
		return this.tripParticipantService.requestToJoin(tripId, request.user!.id);
	}

	@Get()
	listParticipants(@Param('tripId') tripId : string, @Req() request: AuthenticatedRequest)
	{
		return this.tripParticipantService.listParticipants(tripId,request.user!.id);
	}

	@Get('requests')
	listPendingRequest(@Param('tripId') tripId : string,  @Req() request : AuthenticatedRequest) {

		return this.tripParticipantService.listPendingRequest(tripId, request.user!.id);
	}

	@Patch(':userId')
	updateRequest(@Param('tripId') tripId : string,
				@Param('userId') userId : string, @Req() request : AuthenticatedRequest, @Body() updataData : UpdateTripParticipantDto)
	{
		return this.tripParticipantService.treatRequest(tripId, userId, request.user!.id, updataData);
	}

	@Delete(':userId')
	removeParticipant(@Param('tripId') tripId : string,@Param('userId') userId: string,  @Req() request : AuthenticatedRequest)
	{
		return this.tripParticipantService.removeParticipants(tripId, userId, request.user!.id);
	}

}
