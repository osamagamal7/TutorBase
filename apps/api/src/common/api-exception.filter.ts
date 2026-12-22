import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { ApiError } from '@tutorbase/shared';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();

      const apiError: ApiError =
        typeof payload === 'object' &&
        payload !== null &&
        'code' in payload &&
        'message' in payload
          ? {
              error: {
                code: String(payload.code),
                message: String(payload.message),
                details: 'details' in payload ? payload.details : undefined,
              },
            }
          : {
              error: {
                code: status === 404 ? 'NOT_FOUND' : String(status),
                message: exception.message,
              },
            };

      response.status(status).json(apiError);
      return;
    }

    response.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
      },
    });
  }
}
