import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, type INestApplication, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';

/** The API of PulseBoard, under /api, ready for `init()` or `listen()`. */
export async function createApp(): Promise<INestApplication> {
  // Only warnings and errors: NestJS logs every route it maps at the info level.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: ['error', 'warn'] });
  app.disable('x-powered-by');
  app.use(allowedHost);
  app.setGlobalPrefix('api');
  app.useGlobalFilters(new ErrorFilter());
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
 * Turns what a route threw into the answer the site reads: `{ "error": "..." }`. An error nobody
 * planned for goes to the log, and the answer says only that something went wrong.
 */
@Catch()
class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('PulseBoard');

  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    if (error instanceof HttpException) {
      const status = error.getStatus();
      // NestJS answers a path it does not know with "Cannot GET /api/...": the site needs only the fact.
      response.status(status).json({ error: status === HttpStatus.NOT_FOUND ? 'Not found' : error.message });
      return;
    }
    this.logger.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ error: 'Something went wrong on the server' });
  }
}
