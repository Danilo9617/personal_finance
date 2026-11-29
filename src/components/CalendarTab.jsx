import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CreditCard, Calendar } from 'lucide-react';
import { formatBerries } from '../utils/finance';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const DIAS_SEMANA = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'];

export default function CalendarTab({ servicios = [], gastosPersonales = [] }) {
  const hoy = new Date();
  const [cursor, setCursor] = useState(new Date(hoy.getFullYear(), hoy.getMonth(), 1));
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
        subtitulo: `${formatBerries(s.costo_mensual)} · Cargo mensual automático`,
        acento: String(s.nombre || '').toLowerCase().includes('spotify') ? '#10b981' : '#f43f5e',
      })),
    ...gastosPersonales
      .filter((g) => g.activo && Number(g.dia_pago) === diaActivo)
      .map((g) => ({
        titulo: g.nombre,
        subtitulo: `${formatBerries(g.monto)} · ${g.pagado_este_mes ? 'Cubierto este mes' : 'Pendiente por pagar'}`,
        acento: g.pagado_este_mes ? '#10b981' : '#eab308',
      })),
  ];

  return (
    <div>
      {/* Selector de mes */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#121216',
          border: '1px solid rgba(255, 255, 255, 0.09)',
          borderRadius: 16,
          padding: '8px 12px',
          marginBottom: 14,
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
        }}
      >
        <button
          type="button"
          onClick={() => moverMes(-1)}
          aria-label="Mes anterior"
          style={{
            minWidth: 42,
            minHeight: 42,
            borderRadius: 10,
            border: '1px solid rgba(255, 255, 255, 0.08)',
            background: '#1c1c22',
            color: '#38bdf8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ChevronLeft size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 800, fontSize: 15, color: '#f4f4f5' }}>
          <Calendar color="#38bdf8" size={16} />
          <span>{MESES[mes]} {anio}</span>
        </div>

        <button
          type="button"
          onClick={() => moverMes(1)}
          aria-label="Mes siguiente"
          style={{
            minWidth: 42,
            minHeight: 42,
            borderRadius: 10,
            border: '1px solid rgba(255, 255, 255, 0.08)',
            background: '#1c1c22',
            color: '#38bdf8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Cuadrícula del mes */}
      <div
        style={{
          background: '#121216',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 18,
          padding: 12,
          marginBottom: 16,
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.4)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            textAlign: 'center',
            fontSize: 11,
            fontWeight: 700,
            color: '#38bdf8',
            marginBottom: 8,
            textTransform: 'uppercase',
            letterSpacing: 0.4,
          }}
        >
          {DIAS_SEMANA.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
          {Array.from({ length: offsetInicio }).map((_, idx) => (
            <div key={`empty-${idx}`} style={{ height: 44 }} />
          ))}

          {Array.from({ length: totalDias }).map((_, idx) => {
            const dia = idx + 1;
            const seleccionado = dia === diaActivo;
            const hayPersonal = gastosPersonales.some((g) => g.activo && Number(g.dia_pago) === dia);
            const hayDebito = servicios.some((s) => Number(s.dia_corte_banco) === dia);

            return (
              <button
                key={dia}
                type="button"
                onClick={() => setDiaActivo(dia)}
                style={{
                  height: 44,
                  borderRadius: 10,
                  border: seleccionado ? '1px solid #2563eb' : '1px solid transparent',
                  background: seleccionado ? 'rgba(37, 99, 235, 0.18)' : 'transparent',
                  color: seleccionado ? '#38bdf8' : '#f4f4f5',
                  fontSize: 13,
                  fontWeight: seleccionado ? 800 : 500,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <span>{dia}</span>
                <div style={{ display: 'flex', gap: 3, marginTop: 3, height: 5 }}>
                  {hayPersonal && (
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#eab308' }} />
                  )}
                  {hayDebito && (
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#f43f5e' }} />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Leyenda */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 16,
            marginTop: 12,
            paddingTop: 10,
            borderTop: '1px solid rgba(255, 255, 255, 0.06)',
            fontSize: 12,
            color: '#a1a1aa',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#eab308' }} />
            Obligación personal
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#f43f5e' }} />
            Débito suscripción
          </span>
        </div>
      </div>

      {/* Detalle del día */}
      <div
        style={{
          background: '#121216',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: 18,
          padding: 16,
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.4)',
        }}
      >
        <h4 style={{ margin: '0 0 12px', fontSize: 14, color: '#38bdf8', fontWeight: 700 }}>
          Agenda del {diaActivo} de {MESES[mes]}
        </h4>

        {compromisosDia.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: '#a1a1aa' }}>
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
                  background: '#09090b',
                  borderRadius: 12,
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderLeft: `3px solid ${item.acento}`,
                }}
              >
                <CreditCard color={item.acento} size={18} />
                <div>
                  <strong style={{ display: 'block', fontSize: 14, color: '#f4f4f5' }}>
                    {item.titulo}
                  </strong>
                  <span style={{ fontSize: 12, color: '#d4d4d8', fontVariantNumeric: 'tabular-nums' }}>
                    {item.subtitulo}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}