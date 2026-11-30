
import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TripsModule } from './trips/trips.module';
import {ConfigModule} from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';

import { ItineraryModule } from './itinerary/itinerary.module';
import { ChecklistModule } from './checklist/checklist.module';
import { AnalyticsModule } from './analytics/analytics.module';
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
import { ActivityModule } from './activity/activity.module';
import { UsersModule } from './users/users.module';
import { RbacController } from './rbac/rbac.controller';
import { RbacModule } from './rbac/rbac.module';
import { DashboardModule } from './ dashboard/dashboard.module';
import { FriendsModule } from './friends/friends.module';
import { NotificationsModule } from './notifications/notifications.module';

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
        rootPath : join(process.cwd(), 'uploads', 'public'),
        serveRoot : '/uploads',
      },),
    TripsModule,
    AuthModule,
    PrismaModule,
    ItineraryModule,
    TripParticipantModule,
    ChecklistModule,
    CommunityModule,
    CommunityMemberModule,
    PostsModule,
    PostCommentsModule,
    PostLikesModule,
    FilesModule,
    ProfileModule,
    DestinationsModule,
    ChatModule,
    ActivityModule,
    AnalyticsModule,
    UsersModule,
    RbacModule,
    DashboardModule,
    FriendsModule,
    NotificationsModule,
  ],
  controllers: [AppController, RbacController],
  providers: [AppService],
})
export class AppModule {}
