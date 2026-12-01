export function parseSheetBool(val) {
  if (typeof val === 'boolean') return val;
  return String(val || '').trim().toUpperCase() === 'TRUE';
}

export function formatBerries(amount) {
  return '฿ ' + Math.round(Number(amount || 0)).toLocaleString('es-CO');
}

export function parseSheetDate(valorFecha) {
  if (!valorFecha) return null;
  if (valorFecha instanceof Date && !isNaN(valorFecha.getTime())) {
    return new Date(
      valorFecha.getFullYear(),
      valorFecha.getMonth(),
      valorFecha.getDate()
    );
  }

  const strLimpio = String(valorFecha).trim().substring(0, 10);
  const partes = strLimpio.split('-');
  if (
    partes.length === 3 &&
    !isNaN(partes[0]) &&
    !isNaN(partes[1]) &&
    !isNaN(partes[2])
  ) {
    return new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
  }

  const parsed = new Date(valorFecha);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function construirFechaConDia(anio, mes, dia) {
  const ultimoDia = new Date(anio, mes + 1, 0).getDate();
  const diaSeguro = Math.min(Math.max(1, Number(dia || 1)), ultimoDia);
  return new Date(anio, mes, diaSeguro);
}

export function calcularCuentaRegresiva(servicio, hoy = new Date()) {
  const fechaObjetivo = parseSheetDate(servicio.fecha_renovacion_anual);
  if (!fechaObjetivo) {
    return {
      fechaFormateada: 'Sin fecha',
      diasRestantes: null,
      mesesRestantes: 0,
    };
  }

  const hoyLimpio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const dias = Math.ceil((fechaObjetivo - hoyLimpio) / (1000 * 60 * 60 * 24));
  const mesesRestantes = Math.max(0, Math.ceil(dias / 30));

  return {
    fechaFormateada: fechaObjetivo.toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    diasRestantes: dias,
    mesesRestantes,
  };
}

export function getUrgenciaGastoMes(gasto, hoy = new Date()) {
  if (!gasto.activo) return 'pausado';
  if (gasto.pagado_este_mes) return 'pagado';

  const hoyLimpio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const fechaVencimiento = construirFechaConDia(
    hoy.getFullYear(),
    hoy.getMonth(),
    gasto.dia_pago
  );
  const diffDias = Math.ceil(
    (fechaVencimiento - hoyLimpio) / (1000 * 60 * 60 * 24)
  );

  if (diffDias < 0) return 'vencido';
  if (diffDias <= 5) return 'proximo';
  return 'normal';
}

export function descargarAlarma5Dias({
  titulo,
  monto,
  diaMes,
  fechaExacta,
  recurrencia = 'MONTHLY',
}) {
  const hoy = new Date();
  const hoyLimpio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  let fechaEvento;

  if (fechaExacta) {
    fechaEvento = parseSheetDate(fechaExacta) || hoyLimpio;
  } else {
    fechaEvento = construirFechaConDia(hoy.getFullYear(), hoy.getMonth(), diaMes);
    if (fechaEvento < hoyLimpio) {
      fechaEvento = construirFechaConDia(
        hoy.getFullYear(),
        hoy.getMonth() + 1,
        diaMes
      );
    }
  }

  const pad = (n) => String(n).padStart(2, '0');
  const y = fechaEvento.getFullYear();
  const m = pad(fechaEvento.getMonth() + 1);
  const d = pad(fechaEvento.getDate());

  const dtStart = `${y}${m}${d}T090000`;
  const dtEnd = `${y}${m}${d}T093000`;
  const uid = `blackleg-${Date.now()}@finanzas.app`;

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Black Leg Finanzas//ES',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${y}${m}${d}T080000Z`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:Pago: ${titulo} (${formatBerries(monto)})`,
    `DESCRIPTION:Recordatorio 5 días antes del vencimiento de ${titulo}.`,
    `RRULE:FREQ=${recurrencia}`,
    'BEGIN:VALARM',
    'TRIGGER:-P5D',
    'ACTION:DISPLAY',
    `DESCRIPTION:Faltan 5 días para pagar ${titulo} (${formatBerries(monto)})`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `alarma-${titulo.toLowerCase().replace(/\s+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}