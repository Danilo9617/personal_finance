import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatBerries } from '../utils/finance';

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const DIAS_SEMANA = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];

export default function CalendarTab({ servicios = [], gastosPersonales = [] }) {
  const hoy = new Date();
  const [cursor, setCursor] = useState(
    new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  );
  const [diaActivo, setDiaActivo] = useState(hoy.getDate());

  const anio = cursor.getFullYear();
  const mes = cursor.getMonth();
  const offsetInicio = new Date(anio, mes, 1).getDay();
  const totalDias = new Date(anio, mes + 1, 0).getDate();

  const moverMes = (delta) => {
    setCursor(new Date(anio, mes + delta, 1));
    setDiaActivo(1);
  };

  const compromisosDia = [
    ...servicios
      .filter((s) => Number(s.dia_corte_banco) === diaActivo)
      .map((s) => ({
        titulo: `Débito bancario: ${s.nombre}`,
        monto: s.costo_mensual,
        detalle: 'Cargo mensual automático',
        acento: 'var(--accent-steel)',
      })),
    ...gastosPersonales
      .filter((g) => g.activo && Number(g.dia_pago) === diaActivo)
      .map((g) => ({
        titulo: g.nombre,
        monto: g.monto,
        detalle: g.pagado_este_mes ? 'Liquidado' : 'Pendiente',
        acento: g.pagado_este_mes ? 'var(--accent-ok)' : 'var(--accent-brass)',
      })),
  ];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 12,
          marginBottom: 14,
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <h2
          style={{
            margin: 0,
            fontFamily: 'var(--font-editorial)',
            fontSize: 26,
            fontWeight: 400,
            color: 'var(--ink-primary)',
          }}
        >
          {`${MESES[mes]} ${anio}`}
        </h2>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={() => moverMes(-1)}
            aria-label="Mes anterior"
            style={{
              minWidth: 36,
              minHeight: 36,
              borderRadius: 'var(--radius-control)',
              border: '1px solid var(--border-strong)',
              background: 'transparent',
              color: 'var(--ink-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            onClick={() => moverMes(1)}
            aria-label="Mes siguiente"
            style={{
              minWidth: 36,
              minHeight: 36,
              borderRadius: 'var(--radius-control)',
              border: '1px solid var(--border-strong)',
              background: 'transparent',
              color: 'var(--ink-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <section
        aria-label="Cuadrícula mensual"
        style={{
          paddingBottom: 16,
          marginBottom: 20,
          borderBottom: '1px solid var(--border-strong)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            textAlign: 'center',
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--ink-muted)',
            marginBottom: 8,
          }}
        >
          {DIAS_SEMANA.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: 4,
          }}
        >
          {Array.from({ length: offsetInicio }).map((_, idx) => (
            <div key={`empty-${idx}`} style={{ height: 40 }} />
          ))}

          {Array.from({ length: totalDias }).map((_, idx) => {
            const dia = idx + 1;
            const seleccionado = dia === diaActivo;
            const tieneMov =
              gastosPersonales.some(
                (g) => g.activo && Number(g.dia_pago) === dia
              ) || servicios.some((s) => Number(s.dia_corte_banco) === dia);

            return (
              <button
                key={dia}
                type="button"
                aria-pressed={seleccionado}
                onClick={() => setDiaActivo(dia)}
                style={{
                  height: 40,
                  borderRadius: 'var(--radius-control)',
                  border: seleccionado
                    ? '1px solid var(--accent-brass)'
                    : '1px solid transparent',
                  borderBottom: tieneMov
                    ? '2px solid var(--accent-brass)'
                    : seleccionado
                    ? '1px solid var(--accent-brass)'
                    : '1px solid transparent',
                  background: seleccionado
                    ? 'var(--bg-elevated)'
                    : 'transparent',
                  color: seleccionado
                    ? 'var(--accent-brass)'
                    : 'var(--ink-primary)',
                  fontSize: 13,
                  fontWeight: seleccionado || tieneMov ? 600 : 400,
                  fontVariantNumeric: 'tabular-nums',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {dia}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Movimientos del día">
        <h3
          style={{
            margin: '0 0 10px',
            fontFamily: 'var(--font-editorial)',
            fontSize: 20,
            fontWeight: 400,
            color: 'var(--ink-primary)',
          }}
        >
          {`Día ${diaActivo} de ${MESES[mes]}`}
        </h3>

        {compromisosDia.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
            Sin compromisos programados en esta fecha.
          </p>
        ) : (
          <div style={{ borderTop: '1px solid var(--border-hairline)' }}>
            {compromisosDia.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: 12,
                  padding: '12px 0 12px 10px',
                  borderBottom: '1px solid var(--border-hairline)',
                  borderLeft: `2px solid ${item.acento}`,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: 'var(--ink-primary)',
                      overflowWrap: 'break-word',
                    }}
                  >
                    {item.titulo}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--ink-muted)',
                      marginTop: 2,
                    }}
                  >
                    {item.detalle}
                  </div>
                </div>
                <strong
                  style={{
                    fontSize: 14,
                    color: 'var(--ink-primary)',
                    fontVariantNumeric: 'tabular-nums',
                    flexShrink: 0,
                  }}
                >
                  {formatBerries(item.monto)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}