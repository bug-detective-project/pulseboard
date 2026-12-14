import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { useApi } from './test/api';

describe('the API', () => {
  const api = useApi();

  it('answers GET /api/today with the fixed day', async () => {
    const answer = await api.get('/api/today');
    expect(answer.status).toBe(200);
    expect(answer.body).toEqual({ today: '2026-12-15', timeZone: 'America/Los_Angeles' });
  });

  it('refuses a host that is not local with 403', async () => {
    const answer = await api.get('/api/today', { host: 'pulseboard.example.com' });
    expect(answer.status).toBe(403);
    expect(answer.body).toEqual({ error: 'Forbidden host' });
  });

  it('answers an unknown /api path with 404 and an error body', async () => {
    const answer = await api.get('/api/nothing-here');
    expect(answer.status).toBe(404);
    expect(answer.body).toEqual({ error: 'Not found' });
  });
});

@Injectable()
class Greeter {
  greet() {
    return { hello: 'Portland' };
  }
}

@Controller('hello')
class HelloController {
  constructor(private readonly greeter: Greeter) {}

  @Get()
  hello() {
    return this.greeter.greet();
  }
}

@Module({ controllers: [HelloController], providers: [Greeter] })
class HelloModule {}

describe('the compiler of the tests', () => {
  // NestJS finds what a constructor needs in the metadata the compiler writes next to the decorators.
  // Without it the controller gets undefined, and the request fails with 500.
  it('injects a service into a controller', async () => {
    const app = await NestFactory.create(HelloModule, { logger: false });
    await app.init();
    try {
      const answer = await request(app.getHttpServer()).get('/hello');
      expect(answer.body).toEqual({ hello: 'Portland' });
    } finally {
      await app.close();
    }
  });
});
