/**
 * Apps Script Web App для обновления листа stocks_coefs в Google Sheets.
 * Защита: secret в запросе.
 *
 * Deploy: Web app, Execute as: Me, Who has access: Anyone
 */

const CONFIG = {
  SECRET: '',    // Секрет.
  SHEET_NAME: 'stocks_coefs',         // Лист для тарифов.
};

// POST /exec
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return json_(400, { ok: false, error: 'Empty body' });
    }

    const body = JSON.parse(e.postData.contents);

    if (!body.secret || body.secret !== CONFIG.SECRET) {
      return json_(401, { ok: false, error: 'Unauthorized' });
    }

    const spreadsheetId = body.spreadsheetId;
    if (!spreadsheetId) {
      return json_(400, { ok: false, error: 'spreadsheetId is required' });
    }

    const values = body.values;
    if (!Array.isArray(values) || values.length === 0) {
      return json_(400, { ok: false, error: 'values must be non-empty array' });
    }

    const ss = SpreadsheetApp.openById(spreadsheetId);

    let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.SHEET_NAME);
    }

    sheet.clearContents();

    const numRows = values.length;
    const numCols = Math.max.apply(
      null,
      values.map(r => (Array.isArray(r) ? r.length : 0))
    );

    const normalized = values.map(r => {
      const row = Array.isArray(r) ? r.slice() : [];
      while (row.length < numCols) row.push('');
      return row;
    });

    sheet.getRange(1, 1, numRows, numCols).setValues(normalized);

    return json_(200, { ok: true, rows: numRows, cols: numCols });
  } catch (err) {
    return json_(500, {
      ok: false,
      error: String(err && err.stack ? err.stack : err),
    });
  }
}

function json_(status, obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}