import React, { useState } from 'react';
import {
  Check,
  Plus,
  Edit2,
  Trash2,
  RotateCcw,
  Bell,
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

  const listaVisible = mostrarPausados ? gastos : activos;

  const getBordeEstado = (urgencia) => {
    switch (urgencia) {
      case 'vencido':
        return 'var(--accent-danger)';
      case 'proximo':
        return 'var(--accent-brass)';
      case 'pagado':
        return 'var(--accent-ok)';
      case 'pausado':
        return 'var(--ink-muted)';
      default:
        return 'var(--border-strong)';
    }
  };

  return (
    <>
      <section
        aria-label="Resumen del mes"
        style={{
          paddingBottom: 18,
          marginBottom: 20,
          borderBottom: '1px solid var(--border-strong)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 12,
          }}
        >
          <div>
            <span
              style={{
                display: 'block',
                fontSize: 12,
                color: 'var(--ink-secondary)',
                marginBottom: 4,
              }}
            >
              Saldo pendiente del mes
            </span>
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
                color:
                  pendienteMes > 0
                    ? 'var(--accent-brass)'
                    : 'var(--accent-ok)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(pendienteMes)}
            </div>
          </div>

          <button
            type="button"
            onClick={onNuevoGasto}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              minHeight: 40,
              padding: '0 14px',
              background: 'var(--accent-brass)',
              border: 'none',
              color: 'var(--accent-brass-ink)',
              borderRadius: 'var(--radius-control)',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Plus size={15} /> Anotar
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 14,
            fontSize: 12,
            color: 'var(--ink-secondary)',
            fontVariantNumeric: 'tabular-nums',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span>Presupuesto: </span>
            <strong style={{ color: 'var(--ink-primary)' }}>
              {formatBerries(totalActivos)}
            </strong>
          </div>

          <div>
            <span>Liquidado: </span>
            <strong style={{ color: 'var(--accent-ok)' }}>
              {formatBerries(totalPagados)}
            </strong>
          </div>

          {hayPagados && (
            <button
              type="button"
              onClick={onReiniciarMes}
              disabled={Boolean(ocupadoId)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                background: 'transparent',
                border: '1px solid var(--border-strong)',
                borderRadius: 'var(--radius-control)',
                color: 'var(--ink-primary)',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                minHeight: 30,
                padding: '0 9px',
              }}
            >
              <RotateCcw size={12} /> Reiniciar
            </button>
          )}
        </div>
      </section>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: 13,
            fontWeight: 700,
            color: 'var(--ink-secondary)',
          }}
        >
          {`Obligaciones (${listaVisible.length})`}
        </h2>

        {gastos.some((g) => !g.activo) && (
          <button
            type="button"
            aria-pressed={mostrarPausados}
            onClick={() => setMostrarPausados((v) => !v)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--accent-brass)',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              padding: '4px 0',
            }}
          >
            {mostrarPausados ? 'Ocultar pausados' : 'Ver pausados'}
          </button>
        )}
      </div>

      {listaVisible.length === 0 ? (
        <p
          style={{
            padding: '24px 0',
            color: 'var(--ink-secondary)',
            fontSize: 13,
          }}
        >
          No hay asientos anotados. Usa Anotar para registrar tu primera
          obligación mensual.
        </p>
      ) : (
        <div style={{ borderTop: '1px solid var(--border-hairline)' }}>
          {listaVisible.map((g) => {
            const urgencia = getUrgenciaGastoMes(g);
            const bloqueado = ocupadoId === g.id;

            return (
              <article
                key={g.id}
                style={{
                  padding: '14px 0 14px 12px',
                  borderBottom: '1px solid var(--border-hairline)',
                  borderLeft: `3px solid ${getBordeEstado(urgencia)}`,
                  opacity: g.activo ? 1 : 0.58,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: 'var(--ink-muted)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {`Día ${String(g.dia_pago).padStart(2, '0')}`}
                      </span>
                      <h3
                        style={{
                          margin: 0,
                          fontSize: 15,
                          fontWeight: 600,
                          color: g.pagado_este_mes
                            ? 'var(--ink-secondary)'
                            : 'var(--ink-primary)',
                          textDecoration: g.pagado_este_mes
                            ? 'line-through'
                            : 'none',
                          overflowWrap: 'break-word',
                        }}
                      >
                        {g.nombre}
                      </h3>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: 10,
                        marginTop: 5,
                        fontVariantNumeric: 'tabular-nums',
                        flexWrap: 'wrap',
                      }}
                    >
                      <strong
                        style={{
                          fontSize: 16,
                          fontWeight: 700,
                          color: g.pagado_este_mes
                            ? 'var(--ink-secondary)'
                            : 'var(--ink-primary)',
                        }}
                      >
                        {formatBerries(g.monto)}
                      </strong>

                      {urgencia === 'vencido' && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: 'var(--accent-danger)',
                          }}
                        >
                          Vencido
                        </span>
                      )}
                      {urgencia === 'proximo' && (
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: 'var(--accent-brass)',
                          }}
                        >
                          Vence pronto
                        </span>
                      )}
                      {!g.activo && (
                        <span
                          style={{
                            fontSize: 11,
                            color: 'var(--ink-muted)',
                          }}
                        >
                          Pausado
                        </span>
                      )}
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
                        gap: 5,
                        minHeight: 38,
                        padding: '0 12px',
                        borderRadius: 'var(--radius-control)',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: bloqueado ? 'wait' : 'pointer',
                        background: g.pagado_este_mes
                          ? 'rgba(100, 163, 127, 0.16)'
                          : 'var(--accent-brass)',
                        color: g.pagado_este_mes
                          ? 'var(--accent-ok)'
                          : 'var(--accent-brass-ink)',
                        border: g.pagado_este_mes
                          ? '1px solid var(--accent-ok)'
                          : 'none',
                        flexShrink: 0,
                      }}
                    >
                      <Check size={14} />
                      {g.pagado_este_mes ? 'Cubierto' : 'Liquidar'}
                    </button>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 10,
                    flexWrap: 'wrap',
                  }}
                >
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
                        minHeight: 32,
                        padding: '0 9px',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-strong)',
                        borderRadius: 'var(--radius-control)',
                        color: 'var(--accent-brass)',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Bell size={12} /> Alarma -5d
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={bloqueado}
                    onClick={() => onToggleActivo(g)}
                    style={{
                      minHeight: 32,
                      padding: '0 9px',
                      background: 'transparent',
                      border: '1px solid var(--border-hairline)',
                      borderRadius: 'var(--radius-control)',
                      color: 'var(--ink-secondary)',
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {g.activo ? 'Pausar' : 'Activar'}
                  </button>

                  <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
                    <button
                      type="button"
                      disabled={bloqueado}
                      onClick={() => onEditarGasto(g)}
                      aria-label="Editar obligación"
                      style={{
                        minWidth: 32,
                        minHeight: 32,
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--ink-primary)',
                        borderRadius: 'var(--radius-control)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Edit2 size={13} />
                    </button>

                    <button
                      type="button"
                      disabled={bloqueado}
                      onClick={() => onEliminarGasto(g)}
                      aria-label="Eliminar obligación"
                      style={{
                        minWidth: 32,
                        minHeight: 32,
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--accent-danger)',
                        borderRadius: 'var(--radius-control)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}