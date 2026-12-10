import { INestApplicationContext } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { JwtService } from '@nestjs/jwt';
import { Server, ServerOptions, Socket } from 'socket.io';

export class AuthIoAdapter extends IoAdapter {
  constructor(private readonly app: INestApplicationContext) {
    super(app)
  }

    createIOServer(port: number, options?: ServerOptions): Server {
    const server: Server = super.createIOServer(port, {
      ...options,
      cors: {
        origin: 'http://localhost:2000',
        credentials: true,
      },
    } as ServerOptions);

    const jwt = this.app.get(JwtService)


    server.use(async (socket: Socket, next) => {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Unauthorized'))

      try {
        // 7ta nswl chaymae 3la had lblan mzyan
        const payload = await jwt.verifyAsync<{ sub: string }>(token)
        socket.data.userId = payload.sub;
        next()
      } catch {
        next(new Error('Unauthorized'));
      }
    })

    return server;
  }
}
