import { Test, TestingModule } from '@nestjs/testing';
import { PresenceUserService } from './presence-user.service';

describe('PresenceUserService', () => {
  let service: PresenceUserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PresenceUserService],
    }).compile();

    service = module.get<PresenceUserService>(PresenceUserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
