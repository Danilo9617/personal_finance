export function parseSheetBool(val) {
  if (typeof val === 'boolean') return val;
  return String(val || '').trim().toUpperCase() === 'TRUE';
}

export function formatCOP(amount) {
  return '$' + Math.round(Number(amount || 0)).toLocaleString('es-CO');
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

/**
 * Determina el nivel de alerta de un gasto mensual fijo según el día del mes actual.
 * - 'pagado': ya cubierto este mes
 * - 'vencido': pasó el día de pago y no está pagado
 * - 'proximo': faltan 7 días o menos
 * - 'normal': faltan más de 7 días
 */
export function getUrgenciaGastoMes(gasto, hoy = new Date()) {
  if (!gasto.activo) return 'pausado';
  if (gasto.pagado_este_mes) return 'pagado';

  const diaHoy = hoy.getDate();
  const diaPago = Number(gasto.dia_pago || 1);
  const diff = diaPago - diaHoy;

  if (diff < 0) return 'vencido';
  if (diff <= 7) return 'proximo';
  return 'normal';
}