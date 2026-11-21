import { Test, TestingModule } from '@nestjs/testing';
import { CardstatsController } from './cardstats.controller';

describe('CardstatsController', () => {
  let controller: CardstatsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CardstatsController],
    }).compile();

    controller = module.get<CardstatsController>(CardstatsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
