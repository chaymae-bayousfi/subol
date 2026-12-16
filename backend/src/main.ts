import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { PrismaClientExceptionFilter } from './prisma/prisma-client-exception.filter';
import { AuthIoAdapter } from './common/socket-io.adapter';
import { static as serveStatic, type Response } from 'express';
import { join } from 'path';


const staticOptions = {
  setHeaders: (res: Response) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
  },
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.setGlobalPrefix('api');

  app.useWebSocketAdapter(new AuthIoAdapter(app));

  app.use(cookieParser());

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
  );
  app.use('/uploads',serveStatic(join(process.cwd(), 'uploads', 'public'),staticOptions,),);

  app.useGlobalFilters(new PrismaClientExceptionFilter());


  app.enableCors({
    origin: 'http://localhost:2000',
    credentials: true,
  });


  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
