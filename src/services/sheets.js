export const SHEETS_API_URL =
  process.env.REACT_APP_SHEETS_API_URL ||
  "https://script.google.com/macros/s/AKfycbzRl1T60xoCL19nXq8fuI1p9Kl-bj8Zx3MBQc0ymYMszhl4qtnPUmcc5uPsCU2zHd5lLw/exec";

export async function getSheetsData() {
  const res = await fetch(SHEETS_API_URL, {
    method: 'GET',
    redirect: 'follow',
  });

  if (!res.ok) {
    throw new Error(`Error al leer Google Sheets (${res.status})`);
  }

  return await res.json();
}

export async function sendSheetsAction(sheet, action, data) {
  const res = await fetch(SHEETS_API_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({ sheet, action, data }),
  });

  if (!res.ok) {
    throw new Error(`Error al guardar en ${sheet} (${res.status})`);
  }

  const text = await res.text();
  try {
    const json = JSON.parse(text);
    if (json && json.status === 'error') {
      throw new Error(json.message || 'Error interno en Apps Script');
    }
    return json;
  } catch (e) {
    return { status: 'ok' };
  }
}