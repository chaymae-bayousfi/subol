import { WebSocketGateway,WebSocketServer } from '@nestjs/websockets';

import { Server } from 'socket.io';


@WebSocketGateway({
  cors: {
    origin: 'http://localhost:2000',
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
})
export class NotificationsGateway {
  @WebSocketServer()
  server: Server;

  sendNotification(userId: string, notification: any) {
    this.server.to(`user:${userId}`).emit('notification:new', notification)
  }
}

