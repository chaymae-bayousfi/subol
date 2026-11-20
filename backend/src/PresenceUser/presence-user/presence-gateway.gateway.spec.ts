import { Test, TestingModule } from '@nestjs/testing';
import { PresenceGatewayGateway } from '../presence-user/presence-gateway.gateway';

describe('PresenceGatewayGateway', () => {
  let gateway: PresenceGatewayGateway;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PresenceGatewayGateway],
    }).compile();

    gateway = module.get<PresenceGatewayGateway>(PresenceGatewayGateway);
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });
});
