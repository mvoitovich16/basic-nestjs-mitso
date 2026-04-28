import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { AppLoggerService, sanitizeForLogs, serializeError } from '../logger.service';
import type { HttpRequestLike } from '../../types';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: AppLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<HttpRequestLike>();
    const response = http.getResponse<{
      status: (code: number) => { json?: (payload: unknown) => void; send: (payload: unknown) => void };
      json?: (payload: unknown) => void;
      send: (payload: unknown) => void;
    }>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const message =
      exception instanceof HttpException
        ? this.getExceptionMessage(exception)
        : 'Internal Server Error';

    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.logUnhandledError('Unhandled application error', {
        method: request.method,
        url: request.originalUrl ?? request.url,
        query: sanitizeForLogs(request.query),
        body: sanitizeForLogs(request.body),
        statusCode: status,
        error: serializeError(exception),
      });
    }

    const payload = { message };
    const reply = response.status(status);

    if (reply.json) {
      reply.json(payload);
      return;
    }

    reply.send(payload);
  }

  private getExceptionMessage(exception: HttpException): string {
    const response = exception.getResponse();

    if (typeof response === 'string') {
      return response;
    }

    if (response && typeof response === 'object' && 'message' in response) {
      const message = response['message'];
      if (typeof message === 'string') {
        return message;
      }
    }

    return exception.message;
  }
}
