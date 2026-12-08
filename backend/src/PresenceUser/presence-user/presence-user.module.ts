import { Module } from '@nestjs/common';
import { PresenceUserService } from './presence-user.service';

@Module({
  providers: [PresenceUserService],
  exports: [PresenceUserService]
})
export class PresenceUserModule {}
