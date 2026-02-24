import cron from 'node-cron';
import { fetchTariffsJob } from './jobs/wb.job';
import { syncSheetsJob } from './jobs/google.job';
import { db } from './db/knex';
import { env } from './config/env';

async function start() {
  console.log('Running migrations...');
  await db.migrate.latest();  
  console.log('Migrations completed');

  // Первоначальное получение данных и обновление таблицы, чтобы не ждать начала часа и 30 минут для старта задач
  console.log('Running jobs on startup...');
  await fetchTariffsJob();
  await syncSheetsJob();

  cron.schedule(env.cron.wb, fetchTariffsJob);
  cron.schedule(env.cron.sheets, syncSheetsJob);

  console.log('App started');
}

start().catch(err => {
  console.error('Fatal error on startup', err);
  process.exit(1);
});