import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, type INestApplication, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { setupDocs } from './docs';
import { ApiError } from './errors';

/** The API of PulseBoard, under /api, ready for `init()` or `listen()`. */
export async function createApp(): Promise<INestApplication> {
  // Only warnings and errors: NestJS logs every route it maps at the info level.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: ['error', 'warn'] });
  app.disable('x-powered-by');
  app.use(allowedHost);
  app.setGlobalPrefix('api');
  app.useGlobalFilters(new ErrorFilter());
  setupDocs(app);
  return app;
}

/** Hosts the API answers; the port is ignored. */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * The dashboard runs on the computer of whoever reads it, and only the local site talks to the API:
 * a page on the internet that reaches it through the browser sends another Host, and gets 403.
 */
function allowedHost(req: Request, res: Response, next: NextFunction) {
  const host = req.headers.host ?? '';
  const name = host.startsWith('[') ? host.slice(0, host.indexOf(']') + 1) : host.replace(/:\d+$/, '');
  if (LOCAL_HOSTS.has(name.toLowerCase())) {
    next();
    return;
  }
  res.status(HttpStatus.FORBIDDEN).json({ error: 'Forbidden host' });
}

/**
 * Turns what a route threw into the answer the site reads: `{ "error": "...", "fields": {...} }`.
 * An error nobody planned for goes to the log, and the answer says only that something went wrong.
 */
@Catch()
class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('PulseBoard');

  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    if (error instanceof ApiError) {
      response.status(error.getStatus()).json({ error: error.message, ...(error.fields && { fields: error.fields }) });
      return;
    }
    if (error instanceof HttpException) {
      response.status(error.getStatus()).json({ error: publicMessage(error) });
      return;
    }
    this.logger.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: 'Something went wrong on the server' });
  }
}

/** The message of an error NestJS or Express raised, in the words the site shows. */
function publicMessage(error: HttpException): string {
  const status = error.getStatus();
  // A path the API does not know: NestJS says "Cannot GET /api/...", and the site needs only the fact.
  if (status === HttpStatus.NOT_FOUND) {
    return 'Not found';
  }
  if (status === HttpStatus.PAYLOAD_TOO_LARGE) {
    return 'The body is too large';
  }
  // The body parser's own words name a position in the text nobody sees.
  if (error.cause instanceof SyntaxError) {
    return 'The body is not valid JSON';
  }
  return error.message;
}
