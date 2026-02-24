import { db } from '../db/knex';
import { WbWarehouseTariffRaw  } from '../types/wb';

export async function saveTariffs(tariffs: WbWarehouseTariffRaw [], date: Date = new Date()) {
  const day = toIsoDateOnly(date);

  const rows = tariffs.map((w) => ({
    date: day,
    warehouse_name: w.warehouseName,
    geo_name: w.geoName ?? '',

    box_delivery_base: parseWbNumber(w.boxDeliveryBase),
    box_delivery_coef_expr: parseWbInt(w.boxDeliveryCoefExpr),
    box_delivery_liter: parseWbNumber(w.boxDeliveryLiter),

    box_delivery_marketplace_base: parseWbNumber(w.boxDeliveryMarketplaceBase),
    box_delivery_marketplace_coef_expr: parseWbInt(w.boxDeliveryMarketplaceCoefExpr),
    box_delivery_marketplace_liter: parseWbNumber(w.boxDeliveryMarketplaceLiter),

    box_storage_base: parseWbNumber(w.boxStorageBase),
    box_storage_coef_expr: parseWbInt(w.boxStorageCoefExpr),
    box_storage_liter: parseWbNumber(w.boxStorageLiter),

    updated_at: db.fn.now(),
  }));

  if (!rows.length) return;

  await db('wb_tariffs')
    .insert(rows)
    .onConflict(['date', 'warehouse_name'])
    .merge([
      'geo_name',
      'box_delivery_base',
      'box_delivery_coef_expr',
      'box_delivery_liter',
      'box_delivery_marketplace_base',
      'box_delivery_marketplace_coef_expr',
      'box_delivery_marketplace_liter',
      'box_storage_base',
      'box_storage_coef_expr',
      'box_storage_liter',
      'updated_at',
    ]);
}

function parseWbNumber(v: string | null | undefined): number | null {
  if (!v) return null;
  const s = String(v).trim();
  if (s === '-' || s === '') return null;
  const normalized = s.replace(',', '.');
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

function parseWbInt(v: string | null | undefined): number | null {
  const n = parseWbNumber(v);
  if (n === null) return null;
  return Math.trunc(n);
}

function toIsoDateOnly(d: Date): string {
  return d.toISOString().slice(0, 10);
}