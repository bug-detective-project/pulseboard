import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');
const read = (file: string): string => readFileSync(join(root, file), 'utf8');
/** A file of main, which is a branch of the same repository; in a clone without a local main, origin/main. */
export function onMain(file: string): string {
  const show = (ref: string): string => execFileSync('git', ['show', `${ref}:${file}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    return show('main');
  } catch {
    return show('origin/main');
  }
}

describe('the services of the project', () => {
  it('are declared here exactly as in services.json of main, which its CI uses', () => {
    const declared = JSON.parse(read('package.json')).bugDetective.project.services;
    expect(JSON.parse(onMain('services.json'))).toEqual(declared);
  });

  it('are one PostgreSQL that loads pg_stat_statements, which the measures of Gate 2 read', () => {
    const services = JSON.parse(read('package.json')).bugDetective.project.services;
    expect(Object.keys(services)).toEqual(['db']);
    expect(services.db.image).toBe('postgres:17');
    expect(services.db.args).toEqual(['-c', 'shared_preload_libraries=pg_stat_statements']);
  });

  it('keep their files small: every reset of main ends with a checkpoint (the database lives in memory under its limit)', () => {
    const seed = onMain('api/src/seed/seed.ts');
    expect(seed.slice(seed.indexOf('export async function resetDatabase'))).toMatch(/query\('checkpoint'\)/);
  });

  it("build the site with webpack, whose memory does not grow with the computer's cores", () => {
    expect(JSON.parse(onMain('web/package.json')).scripts.build).toContain('next build --webpack');
  });
});

describe('the QA CLI', () => {
  const run = (lang: string, env: Record<string, string> = {}): string => {
    try {
      execFileSync(process.execPath, ['run.ts', '--ticket', '1', '--workspace', '.', '--package', 'tickets', '--lang', lang], {
        cwd: root,
        encoding: 'utf8',
        env: { PATH: process.env.PATH, ...env },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      return 'no error';
    } catch (error) {
      return `${(error as { status: number }).status} ${(error as { stderr: string }).stderr}`;
    }
  };

  it('refuses to run without the address of the database, in the language asked', () => {
    expect(run('en')).toMatch(/^2 DATABASE_URL is not set/);
    expect(run('pt')).toMatch(/^2 DATABASE_URL não está definida/);
  });

  it("builds and prepares with the project's own commands, the site pointed at the API it starts", () => {
    const cli = read('run.ts');
    expect(cli).toContain("['run', 'build', '-w', 'web']");
    expect(cli).toContain("['run', 'db:reset']");
    expect(cli).toMatch(/API_URL: apiUrl/);
  });

  it('waits for a page of the site that every ticket branch serves at once (Settings reads the report that back-3 slows down)', () => {
    const cli = read('run.ts');
    expect(cli).toContain('[`${siteUrl}/api/today`, `${siteUrl}/sales`]');
    expect(cli).not.toContain('`${siteUrl}/settings`');
  });
});
