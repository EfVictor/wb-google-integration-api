import axios from 'axios';
import { env } from '../config/env';

export async function pushToGoogleSheetsViaAppsScript(values: any[][]): Promise<void> {
  if (!env.google.sheetsIds.length) {
    console.log('[Google] GOOGLE_SHEETS_IDS is empty - skipping sync');
    return;
  }

  for (const spreadsheetId of env.google.sheetsIds) {
    const resp = await axios.post(
      env.google.scriptUrl,
      { 
        secret: env.google.secret,
        spreadsheetId, 
        values 
      },
      { 
        timeout: 30_000, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );

    console.log('[Google] Apps Script updated:', {
      spreadsheetId,
      status: resp.status,
      data: resp.data,
    });
  }
}