import { Module } from '@nestjs/common';
import { ItineraryService } from './itinerary.service';
import { ItineraryController } from './itinerary.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports : [AuthModule, PrismaModule, NotificationsModule],
  providers: [ItineraryService],
  controllers: [ItineraryController]
})
export class ItineraryModule {}
