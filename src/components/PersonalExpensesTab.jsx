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
} from 'lucide-react';
import { formatCOP, getUrgenciaGastoMes } from '../utils/finance';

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

  const listaVisible = mostrarPausados ? gastos : activos;

  const getEstiloTarjeta = (urgencia) => {
    switch (urgencia) {
      case 'vencido':
        return { bg: '#220e12', border: '1px solid #9f1239' };
      case 'proximo':
        return { bg: '#21170a', border: '1px solid #92400e' };
      case 'pausado':
        return { bg: '#090d16', border: '1px dashed #334155' };
      default:
        return { bg: '#0f172a', border: '1px solid #1e293b' };
    }
  };

  return (
    <>
      {/* Resumen mensual */}
      <div
        style={{
          background: '#0f172a',
          border: '1px solid #1e293b',
          borderRadius: 16,
          padding: 16,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
            gap: 8,
          }}
        >
          <span
            style={{
              fontSize: 12,
              color: '#cbd5e1',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <ShieldCheck size={16} color="#38bdf8" /> Obligaciones del Mes
          </span>

          <div style={{ display: 'flex', gap: 8 }}>
            {hayPagados && (
              <button
                type="button"
                onClick={onReiniciarMes}
                title="Desmarcar todos los pagos para iniciar nuevo mes"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  minHeight: 38,
                  padding: '0 10px',
                  background: '#1e293b',
                  border: '1px solid #334155',
                  color: '#cbd5e1',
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
                padding: '0 12px',
                background: '#38bdf8',
                border: 'none',
                color: '#090d16',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Plus size={15} /> Agregar
            </button>
          </div>
        </div>

        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}
        >
          <div
            style={{
              background: '#090d16',
              padding: 12,
              borderRadius: 12,
              border: '1px solid #1e293b',
            }}
          >
            <span
              style={{
                fontSize: 12,
                color: '#94a3b8',
                display: 'block',
                marginBottom: 2,
              }}
            >
              Presupuesto activo
            </span>
            <span style={{ fontSize: 17, fontWeight: 700, color: '#f8fafc' }}>
              {formatCOP(totalActivos)}
            </span>
          </div>
          <div
            style={{
              background: '#090d16',
              padding: 12,
              borderRadius: 12,
              border: '1px solid #1e293b',
            }}
          >
            <span
              style={{
                fontSize: 12,
                color: '#94a3b8',
                display: 'block',
                marginBottom: 2,
              }}
            >
              Falta por pagar
            </span>
            <span
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: pendienteMes > 0 ? '#f59e0b' : '#10b981',
              }}
            >
              {formatCOP(pendienteMes)}
            </span>
          </div>
        </div>
      </div>

      {/* Filtro rápido */}
      {gastos.some((g) => !g.activo) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: 10,
          }}
        >
          <button
            type="button"
            onClick={() => setMostrarPausados((v) => !v)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              fontSize: 12,
              cursor: 'pointer',
              padding: '4px 6px',
            }}
          >
            {mostrarPausados ? 'Ocultar pausados' : 'Mostrar pausados'}
          </button>
        </div>
      )}

      {/* Lista de gastos */}
      {listaVisible.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '32px 16px',
            color: '#64748b',
            fontSize: 14,
          }}
        >
          No tienes gastos registrados aún. Toca en <strong>+ Agregar</strong>{' '}
          para crear el primero (ICETEX, Davivienda, PILA, plan celular...).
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
                  borderRadius: 14,
                  padding: 14,
                  opacity: g.activo ? 1 : 0.65,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          fontSize: 15,
                          fontWeight: 700,
                          color: '#f8fafc',
                        }}
                      >
                        {g.nombre}
                      </h3>
                      {urgencia === 'vencido' && (
                        <span
                          style={{
                            fontSize: 11,
                            background: '#9f1239',
                            color: '#ffe4e6',
                            padding: '2px 7px',
                            borderRadius: 6,
                            fontWeight: 600,
                          }}
                        >
                          Vencido
                        </span>
                      )}
                      {urgencia === 'proximo' && (
                        <span
                          style={{
                            fontSize: 11,
                            background: '#92400e',
                            color: '#fef3c7',
                            padding: '2px 7px',
                            borderRadius: 6,
                            fontWeight: 600,
                          }}
                        >
                          Próximo
                        </span>
                      )}
                      {!g.activo && (
                        <span
                          style={{
                            fontSize: 11,
                            background: '#1e293b',
                            color: '#94a3b8',
                            padding: '2px 7px',
                            borderRadius: 6,
                          }}
                        >
                          Pausado
                        </span>
                      )}
                    </div>

                    <div
                      style={{ fontSize: 13, color: '#cbd5e1', marginTop: 4 }}
                    >
                      <strong>{formatCOP(g.monto)}</strong> · Día límite:{' '}
                      <strong>{g.dia_pago}</strong>
                    </div>

                    {g.notas && (
                      <div
                        style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}
                      >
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
                        padding: '0 12px',
                        borderRadius: 10,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: g.pagado_este_mes ? '#064e3b' : '#f59e0b',
                        color: g.pagado_este_mes ? '#6ee7b7' : '#090d16',
                        border: 'none',
                        flexShrink: 0,
                      }}
                    >
                      {g.pagado_este_mes ? (
                        <CheckCircle2 size={15} />
                      ) : (
                        <Circle size={15} />
                      )}
                      {g.pagado_este_mes ? 'Pagado' : 'Pagar'}
                    </button>
                  )}
                </div>

                {/* Barra inferior de acciones táctiles amplias */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: '1px solid rgba(51, 65, 85, 0.5)',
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
                      background: '#1e293b',
                      border: 'none',
                      borderRadius: 8,
                      color: g.activo ? '#10b981' : '#94a3b8',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginRight: 'auto',
                    }}
                  >
                    {g.activo ? (
                      <ToggleRight size={18} />
                    ) : (
                      <ToggleLeft size={18} />
                    )}
                    {g.activo ? 'Activo' : 'Pausado'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onEditarGasto(g)}
                    aria-label="Editar gasto"
                    style={{
                      minWidth: 40,
                      minHeight: 40,
                      background: '#1e293b',
                      border: 'none',
                      color: '#cbd5e1',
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
                      background: '#1e293b',
                      border: 'none',
                      color: '#ef4444',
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
