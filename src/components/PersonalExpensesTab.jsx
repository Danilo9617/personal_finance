import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Edit2,
  Trash2,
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
  ocupadoId,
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
    totalActivos > 0
      ? Math.min(100, Math.round((totalPagados / totalActivos) * 100))
      : 0;

  const listaVisible = mostrarPausados ? gastos : activos;

  const getBordeUrgencia = (urgencia) => {
    switch (urgencia) {
      case 'vencido':
        return 'var(--accent-danger)';
      case 'proximo':
        return 'var(--accent-gold)';
      case 'pagado':
        return 'var(--accent-ok)';
      case 'pausado':
        return 'var(--ink-muted)';
      default:
        return 'var(--accent-primary)';
    }
  };

  return (
    <>
      <section
        aria-label="Resumen mensual"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          borderRadius: 'var(--radius-panel)',
          padding: 16,
          marginBottom: 16,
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
              fontFamily: 'var(--font-display)',
              fontSize: 14,
              fontWeight: 700,
              color: 'var(--ink-primary)',
            }}
          >
            Libro mensual
          </span>

          <div style={{ display: 'flex', gap: 8 }}>
            {hayPagados && (
              <button
                type="button"
                onClick={onReiniciarMes}
                disabled={Boolean(ocupadoId)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  minHeight: 38,
                  padding: '0 11px',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--ink-secondary)',
                  borderRadius: 'var(--radius-control)',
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
                background: 'var(--accent-primary)',
                border: 'none',
                color: 'var(--accent-primary-ink)',
                borderRadius: 'var(--radius-control)',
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
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              background: 'var(--bg-canvas)',
              padding: 12,
              borderRadius: 10,
              border: '1px solid var(--border-hairline)',
            }}
          >
            <span
              style={{
                fontSize: 12,
                color: 'var(--ink-secondary)',
                display: 'block',
                marginBottom: 4,
              }}
            >
              Presupuesto activo
            </span>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 18,
                fontWeight: 700,
                color: 'var(--ink-primary)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(totalActivos)}
            </span>
          </div>

          <div
            style={{
              background: 'var(--bg-canvas)',
              padding: 12,
              borderRadius: 10,
              border: '1px solid var(--border-hairline)',
            }}
          >
            <span
              style={{
                fontSize: 12,
                color: 'var(--ink-secondary)',
                display: 'block',
                marginBottom: 4,
              }}
            >
              Por cubrir
            </span>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 18,
                fontWeight: 700,
                color:
                  pendienteMes > 0 ? 'var(--accent-gold)' : 'var(--accent-ok)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(pendienteMes)}
            </span>
          </div>
        </div>

        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 12,
              color: 'var(--ink-secondary)',
              marginBottom: 6,
            }}
          >
            <span>Cubierto</span>
            <span
              style={{ color: 'var(--ink-primary)', fontWeight: 700 }}
            >{`${porcentajeCubierto}%`}</span>
          </div>
          <div
            style={{
              height: 5,
              background: 'var(--bg-canvas)',
              borderRadius: 99,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${porcentajeCubierto}%`,
                height: '100%',
                background: 'var(--accent-primary)',
                borderRadius: 99,
                transition: 'width 240ms ease',
              }}
            />
          </div>
        </div>
      </section>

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
            aria-pressed={mostrarPausados}
            onClick={() => setMostrarPausados((v) => !v)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--accent-primary)',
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

      {listaVisible.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '32px 16px',
            color: 'var(--ink-secondary)',
            fontSize: 14,
          }}
        >
          No hay obligaciones registradas. Usa Agregar para crear un
          compromiso.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {listaVisible.map((g) => {
            const urgencia = getUrgenciaGastoMes(g);
            const bloqueado = ocupadoId === g.id;

            return (
              <article
                key={g.id}
                style={{
                  background:
                    urgencia === 'pausado'
                      ? 'var(--bg-canvas)'
                      : 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                  borderLeft: `3px solid ${getBordeUrgencia(urgencia)}`,
                  borderRadius: 'var(--radius-panel)',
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
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: 15,
                        fontWeight: 700,
                        color: 'var(--ink-primary)',
                        overflowWrap: 'break-word',
                      }}
                    >
                      {g.nombre}
                    </h2>

                    <div
                      style={{
                        fontSize: 13,
                        color: 'var(--ink-secondary)',
                        marginTop: 4,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      <strong style={{ color: 'var(--accent-gold)' }}>
                        {formatBerries(g.monto)}
                      </strong>
                      {` · Día ${g.dia_pago}`}
                      {urgencia === 'vencido' ? ' · Vencido' : ''}
                      {urgencia === 'proximo' ? ' · Vence en 5 días o menos' : ''}
                      {!g.activo ? ' · Pausado' : ''}
                    </div>

                    {g.notas && (
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--ink-muted)',
                          marginTop: 4,
                          overflowWrap: 'break-word',
                        }}
                      >
                        {g.notas}
                      </div>
                    )}
                  </div>

                  {g.activo && (
                    <button
                      type="button"
                      disabled={bloqueado}
                      onClick={() => onTogglePago(g)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        minHeight: 42,
                        padding: '0 13px',
                        borderRadius: 'var(--radius-control)',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: bloqueado ? 'wait' : 'pointer',
                        background: g.pagado_este_mes
                          ? 'rgba(16, 185, 129, 0.14)'
                          : 'var(--accent-primary)',
                        color: g.pagado_este_mes
                          ? '#6ee7b7'
                          : 'var(--accent-primary-ink)',
                        border: g.pagado_este_mes
                          ? '1px solid rgba(16, 185, 129, 0.45)'
                          : 'none',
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

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: '1px solid var(--border-hairline)',
                  }}
                >
                  <button
                    type="button"
                    disabled={bloqueado}
                    onClick={() => onToggleActivo(g)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      minHeight: 38,
                      padding: '0 10px',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)',
                      borderRadius: 'var(--radius-control)',
                      color: g.activo
                        ? 'var(--accent-ok)'
                        : 'var(--ink-secondary)',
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
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                        minHeight: 38,
                        padding: '0 10px',
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-strong)',
                        borderRadius: 'var(--radius-control)',
                        color: 'var(--accent-primary)',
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
                    disabled={bloqueado}
                    onClick={() => onEditarGasto(g)}
                    aria-label="Editar obligación"
                    style={{
                      minWidth: 38,
                      minHeight: 38,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--ink-primary)',
                      borderRadius: 'var(--radius-control)',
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
                    disabled={bloqueado}
                    onClick={() => onEliminarGasto(g)}
                    aria-label="Eliminar obligación"
                    style={{
                      minWidth: 38,
                      minHeight: 38,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--accent-danger)',
                      borderRadius: 'var(--radius-control)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}