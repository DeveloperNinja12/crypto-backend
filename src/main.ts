import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/service/exceptionFilter';
import { ConfigService } from '@nestjs/config';
import { json } from 'express';
import rateLimit from 'express-rate-limit';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
  });

  app.use(json());

  app.useGlobalFilters(new GlobalExceptionFilter());

  app.use(
    rateLimit({
      windowMs: 60 * 1000, // 1 minute
      max: 60, // limit each IP to 60 requests per minute
      message: 'Too many requests, please try again later.',
    }),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      /* transform: true,
      whitelist: true,
      forbidNonWhitelisted: false, */
    }),
  );

  const port = configService.get<number>('PORT') || 3000;

  try {
    await app.listen(port);
    console.log(`🚀 Application is running on: http://localhost:${port}`);
  } catch (error) {
    console.error('❌ Failed to start the application:', error);
  }
}
bootstrap();
