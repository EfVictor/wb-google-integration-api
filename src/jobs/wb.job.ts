import { fetchWbTariffs } from '../services/wb.service';
import { saveTariffs } from '../services/wb-tariffs.service';

export async function fetchTariffsJob() {
  try {
    const now = new Date();
    const tariffs = await fetchWbTariffs(now);
    console.log('[WB] tariffs received:', {
      isArray: Array.isArray(tariffs),
      length: tariffs?.length,
      sample: tariffs?.[0],
    });

    await saveTariffs(tariffs,now);
    console.log('[WB] tariffs saved/updated');
  } catch (err: any) {
    const details = err?.response?.data ?? err?.message ?? err;
    console.error('[WB] fetch failed:', details);
  }
}