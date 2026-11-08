
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TripsModule } from './trips/trips.module';
import {ConfigModule} from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ItineraryModule } from './itinerary/itinerary.module';
import { ChatModule } from './chat/chat.module';
import { DestinationsModule } from './destinations/destinations.module';
import { ChecklistModule } from './admin/checklist/checklist.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }), ConfigModule .forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),
    TripsModule,
    AuthModule,
    PrismaModule,
    ItineraryModule,
    ChatModule,
    DestinationsModule,
    ChecklistModule,  
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
