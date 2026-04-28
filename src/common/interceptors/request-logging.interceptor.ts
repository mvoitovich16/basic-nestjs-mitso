import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { AppLoggerService, sanitizeForLogs } from '../logger.service';
import type { HttpRequestLike } from '../../types';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: AppLoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<HttpRequestLike>();
    const response = http.getResponse<{ statusCode?: number }>();
    const startedAt = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          this.logRequest(request, response.statusCode ?? 200, startedAt);
        },
        error: () => {
          this.logRequest(request, response.statusCode ?? 500, startedAt);
        },
      }),
    );
  }

  private logRequest(request: HttpRequestLike, statusCode: number, startedAt: number): void {
    this.logger.logHttpRequest(
      `${request.method} ${request.originalUrl ?? request.url ?? ''} ${statusCode} - ${
        Date.now() - startedAt
      } ms`,
      {
        query: sanitizeForLogs(request.query ?? null),
        body: sanitizeForLogs(request.body ?? null),
      },
    );
  }
}
