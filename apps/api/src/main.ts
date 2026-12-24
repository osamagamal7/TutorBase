import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ApiExceptionFilter } from './common/api-exception.filter.js';
import {
  BadRequestException,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { requestLogger } from './common/request-logger.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.use(requestLogger);
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new ApiExceptionFilter());
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      exceptionFactory: (issues) => {
        return new BadRequestException({
          code: 'VALIDATION_ERROR',
          message: 'Invalid input',
          details: issues.map((issue) => ({
            path: issue.path
              ?.map((segment) =>
                typeof segment === 'object' ? segment.key : segment,
              )
              .join('.'),
            message: issue.message,
          })),
        });
      },
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Tutorbase API')
    .setVersion('1.0')
    .build();

  const documentFactory = () =>
    SwaggerModule.createDocument(app, swaggerConfig);

  if (process.env.NODE_ENV !== 'production') {
    SwaggerModule.setup('/api/docs', app, documentFactory);
  }

  await app.listen(process.env.PORT ?? 4200);
}
await bootstrap();
