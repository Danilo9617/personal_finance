import React from 'react';
import {
  Check,
  Plus,
  Edit2,
  Trash2,
  Settings,
  RefreshCw,
  Bell,
} from 'lucide-react';
import {
  calcularCuentaRegresiva,
  formatBerries,
  descargarAlarma5Dias,
} from '../utils/finance';

export default function SubscriptionsTab({
  servicios,
  datos,
  ocupadoId,
  onNuevoServicio,
  onEditarServicio,
  onNuevoMiembro,
  onEditarMiembro,
  onEliminarMiembro,
  onTogglePago,
  onRenovarCiclo,
}) {
  const totalAnualRequerido = datos.reduce(
    (acc, curr) => acc + (curr.pago ? Number(curr.pago.monto) : 0),
    0
  );
  const totalAportadoEnCaja = datos
    .filter((m) => m.pago?.pagado)
    .reduce((acc, curr) => acc + (curr.pago ? Number(curr.pago.monto) : 0), 0);
  const saldoPendienteTotal = totalAnualRequerido - totalAportadoEnCaja;

  return (
    <>
      <section
        aria-label="Balance del fondo compartido"
        style={{
          paddingBottom: 18,
          marginBottom: 22,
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
              Saldo por recaudar
            </span>
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
                color:
                  saldoPendienteTotal > 0
                    ? 'var(--accent-brass)'
                    : 'var(--accent-ok)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(saldoPendienteTotal)}
            </div>
          </div>

          <button
            type="button"
            onClick={onNuevoServicio}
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
            <Plus size={15} /> Servicio
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 14,
            fontSize: 12,
            color: 'var(--ink-secondary)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <div>
            <span>Recaudado: </span>
            <strong style={{ color: 'var(--accent-ok)' }}>
              {formatBerries(totalAportadoEnCaja)}
            </strong>
          </div>
          <div>
            <span>Meta anual: </span>
            <strong style={{ color: 'var(--ink-primary)' }}>
              {formatBerries(totalAnualRequerido)}
            </strong>
          </div>
        </div>
      </section>

      {servicios.map((servicio) => {
        const miembrosServ = datos.filter(
          (m) => String(m.servicio_id).trim() === String(servicio.id).trim()
        );
        const { fechaFormateada, diasRestantes, mesesRestantes } =
          calcularCuentaRegresiva(servicio);
        const reservaSugerida =
          Number(servicio.costo_mensual || 0) * mesesRestantes;

        return (
          <section
            key={servicio.id}
            style={{
              marginBottom: 26,
              paddingBottom: 18,
              borderBottom: '1px solid var(--border-strong)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 10,
                gap: 8,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 18,
                    fontWeight: 700,
                    color: 'var(--ink-primary)',
                    overflowWrap: 'break-word',
                  }}
                >
                  {servicio.nombre}
                </h2>
                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--ink-secondary)',
                    marginTop: 3,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {`Débito día ${servicio.dia_corte_banco} — ${formatBerries(
                    servicio.costo_mensual
                  )}/mes`}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => onEditarServicio(servicio)}
                  aria-label={`Configurar ${servicio.nombre}`}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--ink-secondary)',
                    minWidth: 36,
                    minHeight: 36,
                    borderRadius: 'var(--radius-control)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Settings size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onNuevoMiembro(servicio.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--ink-primary)',
                    minHeight: 36,
                    padding: '0 11px',
                    borderRadius: 'var(--radius-control)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={14} /> Cupo
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '9px 12px',
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-control)',
                marginBottom: 12,
                fontSize: 12,
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ color: 'var(--ink-secondary)' }}>
                Corte anual:{' '}
                <strong style={{ color: 'var(--ink-primary)' }}>
                  {fechaFormateada}
                </strong>
                {diasRestantes !== null ? ` (${diasRestantes}d)` : ''}
              </span>

              {servicio.fecha_renovacion_anual && (
                <button
                  type="button"
                  onClick={() =>
                    descargarAlarma5Dias({
                      titulo: `Corte anual ${servicio.nombre}`,
                      monto: reservaSugerida || servicio.costo_mensual,
                      fechaExacta: servicio.fecha_renovacion_anual,
                      recurrencia: 'YEARLY',
                    })
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--accent-brass)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <Bell size={13} /> Alarma -5d
                </button>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--border-hairline)' }}>
              {miembrosServ.map((m) => {
                const pagado = m.pago?.pagado;
                const cuota = m.pago ? Number(m.pago.monto) : 0;
                const bloqueado = ocupadoId === m.id;

                return (
                  <div
                    key={m.id}
                    style={{
                      padding: '12px 0 12px 10px',
                      borderBottom: '1px solid var(--border-hairline)',
                      borderLeft: pagado
                        ? '3px solid var(--accent-ok)'
                        : '3px solid var(--accent-brass)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: 'var(--ink-primary)',
                          }}
                        >
                          {m.nombre}
                          {m.es_propietario ? ' (Titular)' : ''}
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: pagado
                              ? 'var(--ink-secondary)'
                              : 'var(--accent-brass)',
                            marginTop: 2,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {formatBerries(cuota)}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={bloqueado}
                        onClick={() => onTogglePago(m)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5,
                          minHeight: 36,
                          padding: '0 11px',
                          borderRadius: 'var(--radius-control)',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: bloqueado ? 'wait' : 'pointer',
                          background: pagado
                            ? 'rgba(100, 163, 127, 0.16)'
                            : 'var(--accent-brass)',
                          color: pagado
                            ? 'var(--accent-ok)'
                            : 'var(--accent-brass-ink)',
                          border: pagado
                            ? '1px solid var(--accent-ok)'
                            : 'none',
                          flexShrink: 0,
                        }}
                      >
                        <Check size={14} />
                        {pagado
                          ? 'Al día'
                          : m.es_propietario
                          ? 'Apartar'
                          : 'Cobrar'}
                      </button>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        marginTop: 8,
                        fontSize: 12,
                      }}
                    >
                      {!m.es_propietario && !pagado && m.telefono && (
                        <a
                          href={`https://wa.me/57${String(m.telefono).replace(
                            /\D/g,
                            ''
                          )}?text=Hola%20${encodeURIComponent(
                            m.nombre
                          )},%20te%20recuerdo%20la%20cuota%20anual%20de%20${encodeURIComponent(
                            servicio.nombre
                          )}%20por%20${encodeURIComponent(
                            formatBerries(cuota)
                          )}.`}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            color: 'var(--accent-ok)',
                            fontWeight: 600,
                            textDecoration: 'underline',
                          }}
                        >
                          Recordar por WhatsApp
                        </a>
                      )}

                      <div
                        style={{
                          display: 'flex',
                          gap: 6,
                          marginLeft: 'auto',
                        }}
                      >
                        <button
                          type="button"
                          disabled={bloqueado}
                          onClick={() => onEditarMiembro(m)}
                          aria-label={`Editar ${m.nombre}`}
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

                        {!m.es_propietario && (
                          <button
                            type="button"
                            disabled={bloqueado}
                            onClick={() => onEliminarMiembro(m)}
                            aria-label={`Eliminar ${m.nombre}`}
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
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {miembrosServ.length > 0 && (
              <button
                type="button"
                disabled={Boolean(ocupadoId)}
                onClick={() => onRenovarCiclo(servicio, miembrosServ)}
                style={{
                  marginTop: 12,
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--accent-steel)',
                  fontSize: 12,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 0',
                  cursor: 'pointer',
                }}
              >
                <RefreshCw size={13} />
                {`Abrir ciclo ${new Date().getFullYear() + 1}`}
              </button>
            )}
          </section>
        );
      })}
    </>
  );
}