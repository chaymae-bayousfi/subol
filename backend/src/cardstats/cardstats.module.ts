import { Module } from '@nestjs/common';
import { CardstatsService } from './cardstats.service';
import { CardstatsController } from './cardstats.controller';

@Module({
  controllers: [CardstatsController],
  providers: [CardstatsService]
})
export class CardstatsModule {}
