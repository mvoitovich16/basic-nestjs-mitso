import fs from 'fs';
import path from 'path';

import { ConsoleLogger, Injectable, type LoggerService } from '@nestjs/common';
import { createLogger, format, transports } from 'winston';

const logsDirectoryPath = path.resolve(process.cwd(), 'logs');

fs.mkdirSync(logsDirectoryPath, { recursive: true });

const SENSITIVE_FIELDS = new Set(['password', 'token']);

const sanitizeForLogs = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForLogs(item));
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).map(([key, currentValue]) => [
      key,
      SENSITIVE_FIELDS.has(key) ? '[redacted]' : sanitizeForLogs(currentValue),
    ]);

    return Object.fromEntries(entries);
  }

  return value;
};

const serializeError = (value: unknown): Record<string, unknown> => {
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: value.stack,
    };
  }

  return {
    value,
  };
};

const winstonLogger = createLogger({
  level: 'info',
  format: format.combine(format.timestamp(), format.errors({ stack: true }), format.json()),
  transports: [
    new transports.File({ filename: path.join(logsDirectoryPath, 'error.log'), level: 'error' }),
    new transports.File({ filename: path.join(logsDirectoryPath, 'app.log') }),
  ],
});

if (process.env['NODE_ENV'] !== 'production') {
  winstonLogger.add(
    new transports.Console({
      format: format.combine(format.colorize(), format.simple()),
    }),
  );
}

@Injectable()
export class AppLoggerService extends ConsoleLogger implements LoggerService {
  log(message: string, context?: string): void {
    if (context) {
      super.log(message, context);
    } else {
      super.log(message);
    }

    winstonLogger.info(message, context ? { context } : undefined);
  }

  error(message: string, trace?: string, context?: string): void {
    if (context || trace) {
      super.error(message, trace, context);
    } else {
      super.error(message);
    }

    winstonLogger.error(message, {
      context,
      trace,
    });
  }

  warn(message: string, context?: string): void {
    if (context) {
      super.warn(message, context);
    } else {
      super.warn(message);
    }

    winstonLogger.warn(message, context ? { context } : undefined);
  }

  debug(message: string, context?: string): void {
    if (context) {
      super.debug(message, context);
    } else {
      super.debug(message);
    }

    winstonLogger.debug(message, context ? { context } : undefined);
  }

  verbose(message: string, context?: string): void {
    if (context) {
      super.verbose(message, context);
    } else {
      super.verbose(message);
    }

    winstonLogger.verbose(message, context ? { context } : undefined);
  }

  logHttpRequest(message: string, meta?: Record<string, unknown>): void {
    winstonLogger.info(message, sanitizeForLogs(meta));
  }

  logUnhandledError(message: string, meta?: Record<string, unknown>): void {
    winstonLogger.error(message, sanitizeForLogs(meta));
  }
}

export { sanitizeForLogs, serializeError };
