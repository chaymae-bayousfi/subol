import { Controller } from '@nestjs/common';
import { Post, Param , Get} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {TripParticipantService} from "./trip-participant.service";



@Controller('/trip/:tripId/participants')
export class TripParticipantController {

	constructor (private readonly tripParticipantService : TripParticipantService) {

	}

	@Post()
	requestToJoin(@Param('tripId') tripId : string, @Body() userId : string)
	{
		return this.tripParticipantService.join(tripId);
	}

	// @Get()


}
