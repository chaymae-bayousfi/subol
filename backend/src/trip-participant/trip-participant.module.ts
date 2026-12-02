import { Module } from '@nestjs/common';
import { TripParticipantService } from './trip-participant.service';
import { TripParticipantController } from './trip-participant.controller';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { FriendsModule } from '../friends/friends.module';

@Module({
  imports: [AuthModule, PrismaModule, FriendsModule],
  providers: [TripParticipantService],
  controllers: [TripParticipantController]
})
export class TripParticipantModule {}
