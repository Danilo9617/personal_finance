import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Edit2,
  Trash2,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  RotateCcw,
  BellRing,
} from 'lucide-react';
import {
  formatBerries,
  getUrgenciaGastoMes,
  descargarAlarma5Dias,
} from '../utils/finance';

export default function PersonalExpensesTab({
  gastos,
  onNuevoGasto,
  onEditarGasto,
  onEliminarGasto,
  onTogglePago,
  onToggleActivo,
  onReiniciarMes,
}) {
  const [mostrarPausados, setMostrarPausados] = useState(true);

  const activos = gastos.filter((g) => g.activo);
  const totalActivos = activos.reduce((acc, g) => acc + Number(g.monto), 0);
  const totalPagados = activos
    .filter((g) => g.pagado_este_mes)
    .reduce((acc, g) => acc + Number(g.monto), 0);
  const pendienteMes = totalActivos - totalPagados;
  const hayPagados = activos.some((g) => g.pagado_este_mes);
  const porcentajeCubierto =
    totalActivos > 0 ? Math.min(100, Math.round((totalPagados / totalActivos) * 100)) : 0;

  const listaVisible = mostrarPausados ? gastos : activos;

  const getEstiloTarjeta = (urgencia) => {
    switch (urgencia) {
      case 'vencido':
        return {
          bg: '#1c0b10',
          border: '1px solid rgba(244, 63, 94, 0.55)',
          barraLateral: '#f43f5e',
        };
      case 'proximo':
        return {
          bg: '#18140b',
          border: '1px solid rgba(234, 179, 8, 0.45)',
          barraLateral: '#eab308',
        };
      case 'pausado':
        return {
          bg: '#0c0c0f',
          border: '1px dashed rgba(255, 255, 255, 0.12)',
          barraLateral: '#3f3f46',
        };
      case 'pagado':
        return {
          bg: '#121216',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          barraLateral: '#10b981',
        };
      default:
        return {
          bg: '#121216',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          barraLateral: '#2563eb',
        };
    }
  };

  return (
    <>
      {/* Resumen Ejecutivo */}
      <div
        style={{
          background: '#121216',
          border: '1px solid rgba(255, 255, 255, 0.09)',
          borderRadius: 18,
          padding: 16,
          marginBottom: 16,
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            gap: 8,
          }}
        >
          <span
            style={{
              fontSize: 12,
              color: '#38bdf8',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              letterSpacing: 0.4,
              textTransform: 'uppercase',
            }}
          >
            <ShieldCheck size={16} color="#38bdf8" /> Control Mensual
          </span>

          <div style={{ display: 'flex', gap: 8 }}>
            {hayPagados && (
              <button
                type="button"
                onClick={onReiniciarMes}
                title="Reiniciar pagos para nuevo mes"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  minHeight: 38,
                  padding: '0 11px',
                  background: '#1c1c22',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#d4d4d8',
                  borderRadius: 10,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={14} /> Nuevo mes
              </button>
            )}
            <button
              type="button"
              onClick={onNuevoGasto}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                minHeight: 38,
                padding: '0 13px',
                background: '#2563eb',
                border: 'none',
                color: '#ffffff',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
              }}
            >
              <Plus size={15} /> Agregar
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
          <div
            style={{
              background: '#09090b',
              padding: 12,
              borderRadius: 12,
              border: '1px solid rgba(255, 255, 255, 0.06)',
            }}
          >
            <span style={{ fontSize: 11, color: '#a1a1aa', display: 'block', marginBottom: 3 }}>
              Presupuesto activo
            </span>
            <span
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: '#f4f4f5',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(totalActivos)}
            </span>
          </div>
          <div
            style={{
              background: '#09090b',
              padding: 12,
              borderRadius: 12,
              border: '1px solid rgba(255, 255, 255, 0.06)',
            }}
          >
            <span style={{ fontSize: 11, color: '#a1a1aa', display: 'block', marginBottom: 3 }}>
              Por cubrir
            </span>
            <span
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: pendienteMes > 0 ? '#eab308' : '#10b981',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(pendienteMes)}
            </span>
          </div>
        </div>

        {/* Barra de progreso Ifrit Blue */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 11,
              color: '#a1a1aa',
              marginBottom: 5,
            }}
          >
            <span>Progreso del mes</span>
            <span style={{ color: '#e4e4e7', fontWeight: 700 }}>{porcentajeCubierto}%</span>
          </div>
          <div
            style={{
              height: 6,
              background: '#09090b',
              borderRadius: 99,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${porcentajeCubierto}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #2563eb, #38bdf8)',
                borderRadius: 99,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* Filtro rápido de pausados */}
      {gastos.some((g) => !g.activo) && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
          <button
            type="button"
            onClick={() => setMostrarPausados((v) => !v)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#38bdf8',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              padding: '4px 6px',
            }}
          >
            {mostrarPausados ? 'Ocultar pausados' : 'Mostrar pausados'}
          </button>
        </div>
      )}

      {/* Lista de obligaciones */}
      {listaVisible.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px 16px', color: '#a1a1aa', fontSize: 14 }}>
          No hay obligaciones registradas. Toca en <strong>+ Agregar</strong> para crear tu primer compromiso.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {listaVisible.map((g) => {
            const urgencia = getUrgenciaGastoMes(g);
            const estilo = getEstiloTarjeta(urgencia);

            return (
              <div
                key={g.id}
                style={{
                  background: estilo.bg,
                  border: estilo.border,
                  borderLeft: `3px solid ${estilo.barraLateral}`,
                  borderRadius: 14,
                  padding: 14,
                  opacity: g.activo ? 1 : 0.6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#f4f4f5' }}>
                        {g.nombre}
                      </h3>
                      {urgencia === 'vencido' && (
                        <span style={{ fontSize: 11, background: '#f43f5e', color: '#fff', padding: '2px 7px', borderRadius: 6, fontWeight: 700 }}>
                          Vencido
                        </span>
                      )}
                      {urgencia === 'proximo' && (
                        <span style={{ fontSize: 11, background: 'rgba(234, 179, 8, 0.16)', color: '#facc15', border: '1px solid rgba(234, 179, 8, 0.35)', padding: '1px 7px', borderRadius: 6, fontWeight: 700 }}>
                          ≤ 5 días
                        </span>
                      )}
                      {!g.activo && (
                        <span style={{ fontSize: 11, background: '#27272a', color: '#a1a1aa', padding: '2px 7px', borderRadius: 6 }}>
                          Pausado
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: 13, color: '#d4d4d8', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
                      <strong style={{ color: '#eab308' }}>{formatBerries(g.monto)}</strong> · Día límite: <strong>{g.dia_pago}</strong>
                    </div>

                    {g.notas && (
                      <div style={{ fontSize: 12, color: '#a1a1aa', marginTop: 4 }}>
                        {g.notas}
                      </div>
                    )}
                  </div>

                  {g.activo && (
                    <button
                      type="button"
                      onClick={() => onTogglePago(g)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        minHeight: 42,
                        padding: '0 13px',
                        borderRadius: 10,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: g.pagado_este_mes ? '#064e3b' : '#2563eb',
                        color: g.pagado_este_mes ? '#6ee7b7' : '#ffffff',
                        border: g.pagado_este_mes ? '1px solid #10b981' : 'none',
                        flexShrink: 0,
                      }}
                    >
                      {g.pagado_este_mes ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                      {g.pagado_este_mes ? 'Pagado' : 'Pagar'}
                    </button>
                  )}
                </div>

                {/* Barra inferior de acciones táctiles */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onToggleActivo(g)}
                    aria-label={g.activo ? 'Pausar gasto' : 'Activar gasto'}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      minHeight: 40,
                      padding: '0 10px',
                      background: '#1c1c22',
                      border: 'none',
                      borderRadius: 8,
                      color: g.activo ? '#10b981' : '#a1a1aa',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginRight: 'auto',
                    }}
                  >
                    {g.activo ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                    {g.activo ? 'Activo' : 'Pausado'}
                  </button>

                  {g.activo && (
                    <button
                      type="button"
                      onClick={() =>
                        descargarAlarma5Dias({
                          titulo: g.nombre,
                          monto: g.monto,
                          diaMes: g.dia_pago,
                          recurrencia: 'MONTHLY',
                        })
                      }
                      title="Agendar alarma en el celular 5 días antes"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                        minHeight: 40,
                        padding: '0 10px',
                        background: 'rgba(56, 189, 248, 0.12)',
                        border: '1px solid rgba(56, 189, 248, 0.3)',
                        borderRadius: 8,
                        color: '#38bdf8',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <BellRing size={14} /> Alarma -5d
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onEditarGasto(g)}
                    aria-label="Editar gasto"
                    style={{
                      minWidth: 40,
                      minHeight: 40,
                      background: '#1c1c22',
                      border: 'none',
                      color: '#d4d4d8',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Edit2 size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onEliminarGasto(g)}
                    aria-label="Eliminar gasto"
                    style={{
                      minWidth: 40,
                      minHeight: 40,
                      background: '#1c1c22',
                      border: 'none',
                      color: '#f43f5e',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}