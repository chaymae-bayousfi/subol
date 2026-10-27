import { Module } from '@nestjs/common';
import { TripParticipantService } from './trip-participant.service';
import { TripParticipantController } from './trip-participant.controller';

@Module({
  providers: [TripParticipantService],
  controllers: [TripParticipantController]
})
export class TripParticipantModule {}
