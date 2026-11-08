import { Module } from '@nestjs/common';
import { TripsService } from './trips.service';
import { TripsController } from './trips.controller';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [AuthModule,
            PrismaModule,
          ],
  providers: [TripsService],
  controllers: [TripsController],
})
export class TripsModule {}
