import { Module } from '@nestjs/common';
import { TripParticipantService } from './trip-participant.service';
import { TripParticipantController } from './trip-participant.controller';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [AuthModule, PrismaModule],
  providers: [TripParticipantService],
  controllers: [TripParticipantController]
})
export class TripParticipantModule {}
