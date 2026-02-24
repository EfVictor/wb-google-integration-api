import knex from 'knex';
import path from 'path';
import { env } from '../config/env';

export const db = knex({
  client: 'pg',
  connection: {
    host: env.postgres.host,
    port: env.postgres.port,
    database: env.postgres.db,
    user: env.postgres.user,
    password: env.postgres.password
  },
  migrations: {
    directory: path.resolve(__dirname, '../../migrations'),
  },
});