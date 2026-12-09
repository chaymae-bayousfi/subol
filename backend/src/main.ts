import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { PrismaClientExceptionFilter } from './prisma/prisma-client-exception.filter';
import { AuthIoAdapter } from './common/socket-io.adapter';



async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useWebSocketAdapter(new AuthIoAdapter(app));
  
  app.use(cookieParser());
  
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
  );

  
  app.useGlobalFilters(new PrismaClientExceptionFilter());


  app.enableCors({
    origin: 'http://localhost:2000',
    credentials: true,
  });

  
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
