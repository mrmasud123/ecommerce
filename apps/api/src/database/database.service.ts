import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import pg from 'pg';

// One shared PostgreSQL connection pool for the whole API.
// Inject it anywhere: constructor(private db: DatabaseService)
@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: pg.Pool;

  constructor(config: ConfigService) {
    this.pool = new pg.Pool({ connectionString: config.getOrThrow<string>('DATABASE_URL') });
  }

  // Run a SQL query and get the rows back.
  // Always pass values as params ($1, $2, ...) — never paste them into the SQL string.
  // That keeps the query safe from SQL injection.
  //   const rows = await db.query<UserRow>('SELECT * FROM users WHERE email = $1', [email]);
  async query<T extends pg.QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
    const result = await this.pool.query<T>(sql, params);
    return result.rows;
  }

  // Same as query(), but returns the first row or null.
  async queryOne<T extends pg.QueryResultRow>(sql: string, params: unknown[] = []): Promise<T | null> {
    const rows = await this.query<T>(sql, params);
    return rows[0] ?? null;
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
