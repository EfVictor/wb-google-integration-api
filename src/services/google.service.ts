import { db } from '../db/knex';
import { env } from '../config/env';
import { pushToGoogleSheetsViaAppsScript } from './google-script.service';

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function syncGoogleSheets(date: Date = new Date()) {
  if (!env.google.sheetsIds.length) {
    console.log('[Google] GOOGLE_SHEETS_IDS is empty - skipping sync');
    return;
  }

  const day = isoDate(date);

  const rows = await db('wb_tariffs')
    .where('date', day)
    .orderBy('box_delivery_coef_expr', 'asc')
    .orderBy('warehouse_name', 'asc');

  // values[][] для Apps Script
  const values: any[][] = [];

  // Заголовки таблицы.
  values.push([
    'date',
    'warehouse_name',
    'geo_name',
    'box_delivery_coef_expr',
    'box_storage_coef_expr',
    'box_delivery_base',
    'box_delivery_liter',
    'box_delivery_marketplace_coef_expr',
    'box_delivery_marketplace_base',
    'box_delivery_marketplace_liter',
    'box_storage_base',
    'box_storage_liter',
    'updated_at',
  ]);

  for (const r of rows) {
    values.push([
      day,
      r.warehouse_name ?? '',
      r.geo_name ?? '',
      r.box_delivery_coef_expr ?? '',
      r.box_storage_coef_expr ?? '',
      r.box_delivery_base ?? '',
      r.box_delivery_liter ?? '',
      r.box_delivery_marketplace_coef_expr ?? '',
      r.box_delivery_marketplace_base ?? '',
      r.box_delivery_marketplace_liter ?? '',
      r.box_storage_base ?? '',
      r.box_storage_liter ?? '',
      r.updated_at ? new Date(r.updated_at).toISOString() : '',
    ]);
  }

  await pushToGoogleSheetsViaAppsScript(values);
}