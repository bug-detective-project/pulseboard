import { type ChildProcess, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { useTestDatabase } from './test/database';

const API_DIR = join(__dirname, '..');

/** The arguments `npm start` gives to node, as package.json writes them. */
function startArguments(): string[] {
  const { scripts } = JSON.parse(readFileSync(join(API_DIR, 'package.json'), 'utf8'));
  const [command, ...args] = scripts.start.split(' ');
  expect(command).toBe('node');
  return args;
}

/** The port the API prints when it is ready; fails with what it printed if it stops first. */
function announcedPort(child: ChildProcess): Promise<string> {
  return new Promise((resolve, reject) => {
    let output = '';
    const read = (chunk: Buffer) => {
      output += chunk.toString();
      const found = /PulseBoard API on http:\/\/localhost:(\d+)/.exec(output);
      if (found) {
        resolve(found[1]);
      }
    };
    child.stdout?.on('data', read);
    child.stderr?.on('data', read);
    child.on('exit', (code) => reject(new Error(`The API stopped with code ${code}:\n${output}`)));
  });
}

describe('npm start', () => {
  // The schema exists and the tables are empty: the API does not load the full sample.
  useTestDatabase();
  let child: ChildProcess | undefined;

  afterEach(() => {
    child?.kill();
  });

  // The tests compile the API with Vite; this runs it the way a person starts it.
  it('starts the API, which answers GET /api/today', async () => {
    child = spawn(process.execPath, startArguments(), {
      cwd: API_DIR,
      env: { ...process.env, PORT: '0', PULSEBOARD_TODAY: '2026-12-15' },
    });
    const port = await announcedPort(child);
    const answer = await fetch(`http://127.0.0.1:${port}/api/today`);
    expect(await answer.json()).toEqual({ today: '2026-12-15', timeZone: 'America/Los_Angeles' });
  }, 30_000);
});
