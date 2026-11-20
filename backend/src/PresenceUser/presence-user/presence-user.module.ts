import { Module } from '@nestjs/common';
import { PresenceUserService } from './presence-user.service';

@Module({
  providers: [PresenceUserService]
})
export class PresenceUserModule {}
