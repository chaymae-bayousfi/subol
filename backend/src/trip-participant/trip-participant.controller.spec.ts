import { Test, TestingModule } from '@nestjs/testing';
import { TripParticipantController } from './trip-participant.controller';

describe('TripParticipantController', () => {
  let controller: TripParticipantController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TripParticipantController],
    }).compile();

    controller = module.get<TripParticipantController>(TripParticipantController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
