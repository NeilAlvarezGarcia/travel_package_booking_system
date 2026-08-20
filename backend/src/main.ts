import 'reflect-metadata';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppDataSource } from './config/data-source';
import { AppModule } from './app.module';
import { env } from './config/env';

async function bootstrap() {
  try {
    await AppDataSource.initialize();
    console.log('Database connected successfully');

    const app = await NestFactory.create(AppModule);

    app.enableCors({
      origin: env.app.corsOrigin,
      credentials: true,
    });

    app.setGlobalPrefix('api', { exclude: ['health'] });

    app.useGlobalPipes(
      new ValidationPipe({
        exceptionFactory: (errors) =>
          new BadRequestException({
            error: errors
              .map((e) => Object.values(e.constraints || {}).join(', '))
              .filter(Boolean)
              .join('; '),
          }),
      }),
    );

    await app.listen(env.app.port);
    console.log(`Backend running on http://localhost:${env.app.port}`);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();
