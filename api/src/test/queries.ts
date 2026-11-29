import { getDataSource } from '../db/data-source';

/**
 * How many queries the test database answered while `run` ran: pg_stat_statements is emptied
 * first, then the calls of every SELECT (or WITH) are added up. Writes and the counting itself
 * are left out.
 */
export async function countQueries(run: () => Promise<unknown>): Promise<number> {
  const db = await getDataSource();
  await db.query('select pg_stat_statements_reset()');
  await run();
  const [{ calls }] = await db.query(`
    select coalesce(sum(s.calls), 0)::int as calls
    from pg_stat_statements s
    join pg_database d on d.oid = s.dbid
    where d.datname = current_database()
      and s.query ~* '^\\s*(select|with)\\y'
      and s.query not ilike '%pg_stat_statements%'`);
  return calls;
}

/**
 * How many blocks (8 kB pages) the statements whose text matches `pattern` (an ILIKE pattern)
 * read while `run` ran, from the buffer cache or from the disk.
 */
export async function blocksRead(run: () => Promise<unknown>, pattern: string): Promise<number> {
  const db = await getDataSource();
  await db.query('select pg_stat_statements_reset()');
  await run();
  const [{ blocks }] = await db.query(
    `select coalesce(sum(s.shared_blks_hit + s.shared_blks_read), 0)::int as blocks
     from pg_stat_statements s
     join pg_database d on d.oid = s.dbid
     where d.datname = current_database() and s.query ilike $1 and s.query not ilike '%pg_stat_statements%'`,
    [pattern],
  );
  return blocks;
}
