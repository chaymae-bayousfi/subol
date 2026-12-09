import { Module } from '@nestjs/common';
import { DestinationsService } from './destinations.service';
import { DestinationsController } from './destinations.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports : [PrismaModule, AuthModule],
  providers: [DestinationsService],
  controllers: [DestinationsController]
})
export class DestinationsModule {}
