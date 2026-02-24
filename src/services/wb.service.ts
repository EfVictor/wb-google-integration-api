import axios from 'axios';
import { env } from '../config/env';
import { WbTariffsResponseRaw, WbWarehouseTariffRaw } from '../types/wb';

function formatDateYYYYMMDD(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function fetchWbTariffs(date: Date = new Date()): Promise<WbWarehouseTariffRaw[]> {
  const response = await axios.get<WbTariffsResponseRaw>(env.wb.url, {
    headers: { Authorization: env.wb.apiKey },
    params: { date: formatDateYYYYMMDD(date) },
    timeout: 30_000,
  });

  const list = response.data?.response?.data?.warehouseList;

  if (!Array.isArray(list)) {
    throw new Error(
      `Unexpected WB response shape: ${JSON.stringify(response.data).slice(0, 500)}`
    );
  }

  return list;
}