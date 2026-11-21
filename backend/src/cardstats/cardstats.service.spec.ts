import { Test, TestingModule } from '@nestjs/testing';
import { CardstatsService } from './cardstats.service';

describe('CardstatsService', () => {
  let service: CardstatsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CardstatsService],
    }).compile();

    service = module.get<CardstatsService>(CardstatsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
