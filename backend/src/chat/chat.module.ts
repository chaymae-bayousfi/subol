import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ChatGateway } from './chat.gateway';

@Module({
  imports: [AuthModule,
              PrismaModule,
            ],
  providers: [ChatService,ChatGateway],
  controllers: [ChatController],
  exports: [ChatService],
})
export class ChatModule {}

