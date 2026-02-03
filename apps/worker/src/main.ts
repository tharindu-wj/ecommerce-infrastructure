import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const logger = new Logger('Worker');
  logger.log('🚀 Worker started - listening for SQS events');

  // Keep the worker running
  process.on('SIGINT', async () => {
    logger.log('Shutting down worker...');
    await app.close();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    logger.log('Shutting down worker...');
    await app.close();
    process.exit(0);
  });
}

bootstrap();
