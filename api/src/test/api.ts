import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { createApp } from '../create-app';

/** The day every API test runs on: the Tuesday of the mocks. */
export const TODAY = '2026-12-15';
const HOST = 'localhost:3001';

interface RequestOptions {
  /** The Host header; a local client's by default. */
  host?: string;
}

/** The API on the fixed day. Every request goes with the Host a local client sends. */
export function useApi() {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createApp();
    await app.init();
  });
  afterAll(async () => {
    await app?.close();
  });
  beforeEach(() => {
    vi.stubEnv('PULSEBOARD_TODAY', TODAY);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  return {
    get: (url: string, options: RequestOptions = {}) => request(app.getHttpServer()).get(url).set('Host', options.host ?? HOST),
  };
}
