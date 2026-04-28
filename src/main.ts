import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { NestExpressApplication } from '@nestjs/platform-express';

import { AppModule } from './app.module';
import { PORT, USE_FASTIFY } from './common/config';
import { AppLoggerService, serializeError } from './common/logger.service';

const registerProcessErrorHandlers = (logger: AppLoggerService): void => {
  process.on('uncaughtException', (error: Error) => {
    logger.logUnhandledError('Uncaught exception detected', {
      error: serializeError(error),
    });
  });

  process.on('unhandledRejection', (reason: unknown) => {
    logger.logUnhandledError('Unhandled rejection detected', {
      error: serializeError(reason),
    });
  });
};

async function bootstrap(): Promise<void> {
  const logger = new AppLoggerService();

  registerProcessErrorHandlers(logger);

  const app = USE_FASTIFY
    ? await NestFactory.create<NestFastifyApplication>(
        AppModule,
        new FastifyAdapter(),
        { logger: false },
      )
    : await NestFactory.create<NestExpressApplication>(AppModule, { logger: false });

  app.useLogger(logger);
  await app.listen(PORT, '0.0.0.0');

  logger.log(
    `App is running on http://localhost:${PORT} using ${USE_FASTIFY ? 'fastify' : 'express'}`,
  );
}

bootstrap().catch((error: unknown) => {
  const logger = new AppLoggerService();
  logger.logUnhandledError('Failed to start application', {
    error: serializeError(error),
  });
  process.exit(1);
});
