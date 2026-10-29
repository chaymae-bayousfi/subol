import { Module } from '@nestjs/common';
import { ItineraryService } from './itinerary.service';
import { ItineraryController } from './itinerary.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports : [AuthModule, PrismaModule],
  providers: [ItineraryService],
  controllers: [ItineraryController]
})
export class ItineraryModule {}
