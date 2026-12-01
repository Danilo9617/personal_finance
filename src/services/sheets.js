const SHEETS_API_URL = process.env.REACT_APP_SHEETS_API_URL;
const SHEETS_API_KEY = process.env.REACT_APP_SHEETS_API_KEY || '';
const REQUEST_TIMEOUT_MS = 12000;

function validarConfiguracion() {
  if (!SHEETS_API_URL) {
    throw new Error(
      'Falta configurar REACT_APP_SHEETS_API_URL en las variables de entorno.'
    );
  }
}

async function fetchConTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Tiempo de espera agotado al conectar con Google Sheets.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function getSheetsData() {
  validarConfiguracion();

  const url = new URL(SHEETS_API_URL);
  if (SHEETS_API_KEY) {
    url.searchParams.set('key', SHEETS_API_KEY);
  }

  const res = await fetchConTimeout(url.toString(), {
    method: 'GET',
    redirect: 'follow',
  });

  if (!res.ok) {
    throw new Error(`Error al leer Google Sheets (${res.status})`);
  }

  const json = await res.json();
  if (json && json.status === 'error') {
    throw new Error(json.message || 'Acceso denegado o error en Apps Script');
  }

  return json;
}

export async function sendSheetsAction(sheet, action, data) {
  validarConfiguracion();

  const res = await fetchConTimeout(SHEETS_API_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      key: SHEETS_API_KEY,
      sheet,
      action,
      data,
    }),
  });

  if (!res.ok) {
    throw new Error(`Error al guardar en ${sheet} (${res.status})`);
  }

  const text = await res.text();
  let json = null;

  if (text && text.trim()) {
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error('Respuesta inesperada de Google Apps Script (no es JSON válido).');
    }
  }

  if (json && json.status === 'error') {
    throw new Error(json.message || 'Error interno en Apps Script');
  }

  return json || { status: 'ok' };
}