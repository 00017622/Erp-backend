/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { env } from './config/env/env';
import { setupSwagger } from './config/swagger/swagger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  // app.use(
  //   cors({
  //     origin: CLIENT_URL,
  //     methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  //     allowedHeaders: 'Content-Type, Authorization',
  //     credentials: true,
  //   }),
  // );

  const port = env().PORT;

  // swagger
  setupSwagger(app);

  await app.listen(port);

  Logger.log(
    `🚀 Application is running on: http://localhost:${port}/api`,
  );
}

bootstrap();