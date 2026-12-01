import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CreditCard, Calendar } from 'lucide-react';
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
        subtitulo: `${formatBerries(s.costo_mensual)} · Cargo mensual`,
        acento: 'var(--accent-danger)',
      })),
    ...gastosPersonales
      .filter((g) => g.activo && Number(g.dia_pago) === diaActivo)
      .map((g) => ({
        titulo: g.nombre,
        subtitulo: `${formatBerries(g.monto)} · ${
          g.pagado_este_mes ? 'Cubierto' : 'Pendiente'
        }`,
        acento: g.pagado_este_mes ? 'var(--accent-ok)' : 'var(--accent-gold)',
      })),
  ];

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          borderRadius: 'var(--radius-panel)',
          padding: '8px 12px',
          marginBottom: 14,
        }}
      >
        <button
          type="button"
          onClick={() => moverMes(-1)}
          aria-label="Mes anterior"
          style={{
            minWidth: 40,
            minHeight: 40,
            borderRadius: 'var(--radius-control)',
            border: '1px solid var(--border-hairline)',
            background: 'var(--bg-elevated)',
            color: 'var(--accent-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ChevronLeft size={18} />
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 15,
            color: 'var(--ink-primary)',
          }}
        >
          <Calendar color="var(--accent-primary)" size={16} />
          <span>{`${MESES[mes]} ${anio}`}</span>
        </div>

        <button
          type="button"
          onClick={() => moverMes(1)}
          aria-label="Mes siguiente"
          style={{
            minWidth: 40,
            minHeight: 40,
            borderRadius: 'var(--radius-control)',
            border: '1px solid var(--border-hairline)',
            background: 'var(--bg-elevated)',
            color: 'var(--accent-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <section
        aria-label="Calendario de pagos"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          borderRadius: 'var(--radius-panel)',
          padding: 12,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            textAlign: 'center',
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--ink-secondary)',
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
            <div key={`empty-${idx}`} style={{ height: 42 }} />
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
                  height: 42,
                  borderRadius: 'var(--radius-control)',
                  border: seleccionado
                    ? '1px solid var(--accent-primary)'
                    : '1px solid transparent',
                  background: seleccionado
                    ? 'var(--bg-elevated)'
                    : 'transparent',
                  color: seleccionado
                    ? 'var(--accent-primary)'
                    : 'var(--ink-primary)',
                  fontSize: 13,
                  fontWeight: seleccionado ? 700 : 500,
                  borderBottom: tieneMov
                    ? '2px solid var(--accent-gold)'
                    : seleccionado
                    ? '1px solid var(--accent-primary)'
                    : '1px solid transparent',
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

        <div
          style={{
            marginTop: 12,
            paddingTop: 10,
            borderTop: '1px solid var(--border-hairline)',
            fontSize: 12,
            color: 'var(--ink-secondary)',
          }}
        >
          Los días con subrayado dorado tienen obligaciones o débitos
          programados.
        </div>
      </section>

      <section
        aria-label="Detalle del día"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          borderRadius: 'var(--radius-panel)',
          padding: 16,
        }}
      >
        <h2
          style={{
            margin: '0 0 12px',
            fontFamily: 'var(--font-display)',
            fontSize: 14,
            color: 'var(--ink-primary)',
            fontWeight: 700,
          }}
        >
          {`Agenda del ${diaActivo} de ${MESES[mes]}`}
        </h2>

        {compromisosDia.length === 0 ? (
          <p
            style={{ margin: 0, fontSize: 13, color: 'var(--ink-secondary)' }}
          >
            Sin pagos ni débitos programados para esta fecha.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {compromisosDia.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  background: 'var(--bg-canvas)',
                  borderRadius: 10,
                  border: '1px solid var(--border-hairline)',
                  borderLeft: `3px solid ${item.acento}`,
                }}
              >
                <CreditCard color={item.acento} size={18} />
                <div style={{ minWidth: 0 }}>
                  <strong
                    style={{
                      display: 'block',
                      fontSize: 14,
                      color: 'var(--ink-primary)',
                      overflowWrap: 'break-word',
                    }}
                  >
                    {item.titulo}
                  </strong>
                  <span
                    style={{
                      fontSize: 12,
                      color: 'var(--ink-secondary)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.subtitulo}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}