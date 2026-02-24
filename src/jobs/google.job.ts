import { syncGoogleSheets } from '../services/google.service';

export async function syncSheetsJob() {
   try {
    const now = new Date();
    await syncGoogleSheets(now);
    console.log('[Google] sheets sync finished');
  } catch (err: any) {
    const details = err?.response?.data ?? err?.message ?? err;
    console.error('[Google] sync failed:', details);
  }
}