
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TripsModule } from './trips/trips.module';
import {ConfigModule} from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';

import { ItineraryModule } from './itinerary/itinerary.module';
import { TripParticipantModule } from './trip-participant/trip-participant.module';
import { CommunityModule } from './community/community.module';
import { CommunityMemberModule } from './community-member/community-member.module';
import { PostsModule } from './posts/posts.module';
import { PostCommentsModule } from './post-comments/post-comments.module';
import { PostLikesModule } from './post-likes/post-likes.module';
import { FilesModule } from './files/files.module';
import { ProfileModule } from './profile/profile.module';
import { DestinationsModule } from './destinations/destinations.module';

import { ChatModule } from './chat/chat.module';


import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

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
    ServeStaticModule.forRoot(
      {
        rootPath : join(process.cwd(), 'uploads', 'avatars'),
        serveRoot : '/uploads/avatars',
      },
      {
        rootPath : join(process.cwd(), 'uploads', 'destinations'),
        serveRoot : '/uploads/destinations',
      },
      {
        rootPath : join(process.cwd(), 'uploads', 'trip'),
        serveRoot : '/uploads/covers',
      },
      {
        rootPath : join(process.cwd(), 'uploads', 'community'),
        serveRoot : '/uploads/destinations',
      }),
    TripsModule,
    AuthModule,
    PrismaModule,
    ItineraryModule,
    TripParticipantModule,
    CommunityModule,
    CommunityMemberModule,
    PostsModule,
    PostCommentsModule,
    PostLikesModule,
    FilesModule,
    ProfileModule,
    DestinationsModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
