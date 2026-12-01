import React from 'react';
import {
  CheckCircle2,
  Circle,
  Smartphone,
  Plus,
  Edit2,
  Trash2,
  Clock,
  Settings,
  RefreshCw,
  BellRing,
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
  const porcentajeRecaudado =
    totalAnualRequerido > 0
      ? Math.min(
          100,
          Math.round((totalAportadoEnCaja / totalAnualRequerido) * 100)
        )
      : 0;

  return (
    <>
      <section
        aria-label="Fondo de suscripciones"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          borderRadius: 'var(--radius-panel)',
          padding: 16,
          marginBottom: 18,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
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
            Fondo compartido
          </span>

          <button
            type="button"
            onClick={onNuevoServicio}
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
            <Plus size={15} /> Servicio
          </button>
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
              Recaudado
            </span>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 18,
                fontWeight: 700,
                color: 'var(--accent-ok)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(totalAportadoEnCaja)}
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
              Pendiente
            </span>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 18,
                fontWeight: 700,
                color:
                  saldoPendienteTotal > 0
                    ? 'var(--accent-gold)'
                    : 'var(--ink-secondary)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(saldoPendienteTotal)}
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
            <span>Cobertura anual</span>
            <span
              style={{ color: 'var(--ink-primary)', fontWeight: 700 }}
            >{`${porcentajeRecaudado}%`}</span>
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
                width: `${porcentajeRecaudado}%`,
                height: '100%',
                background: 'var(--accent-primary)',
                borderRadius: 99,
                transition: 'width 240ms ease',
              }}
            />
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
              marginBottom: 18,
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--radius-panel)',
              padding: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 12,
                gap: 8,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 17,
                    fontWeight: 700,
                    color: 'var(--ink-primary)',
                    overflowWrap: 'break-word',
                  }}
                >
                  {servicio.nombre}
                </h2>
                <span
                  style={{
                    fontSize: 12,
                    color: 'var(--ink-secondary)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {`${miembrosServ.length} cupos · Débito día ${
                    servicio.dia_corte_banco
                  } · ${formatBerries(servicio.costo_mensual)}/mes`}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => onEditarServicio(servicio)}
                  aria-label={`Configurar ${servicio.nombre}`}
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)',
                    color: 'var(--ink-primary)',
                    minWidth: 38,
                    minHeight: 38,
                    borderRadius: 'var(--radius-control)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Settings size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => onNuevoMiembro(servicio.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'var(--accent-primary)',
                    border: 'none',
                    color: 'var(--accent-primary-ink)',
                    minHeight: 38,
                    padding: '0 12px',
                    borderRadius: 'var(--radius-control)',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={15} /> Cupo
                </button>
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-canvas)',
                border: '1px solid var(--border-hairline)',
                borderRadius: 10,
                padding: '10px 12px',
                marginBottom: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={15} color="var(--accent-primary)" />
                  <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                    Corte anual:{' '}
                    <strong style={{ color: 'var(--ink-primary)' }}>
                      {fechaFormateada}
                    </strong>
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'var(--accent-ok)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {diasRestantes !== null ? `${diasRestantes} días` : '--'}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 8,
                  borderTop: '1px solid var(--border-hairline)',
                  gap: 8,
                }}
              >
                {reservaSugerida > 0 ? (
                  <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                    {`Reserva (${mesesRestantes}m): `}
                    <strong
                      style={{
                        color: 'var(--accent-gold)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatBerries(reservaSugerida)}
                    </strong>
                  </span>
                ) : (
                  <span />
                )}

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
                      minHeight: 34,
                      padding: '0 10px',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: 'var(--radius-control)',
                      color: 'var(--accent-primary)',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <BellRing size={13} /> Alarma -5d
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {miembrosServ.map((m) => {
                const pagado = m.pago?.pagado;
                const cuota = m.pago ? Number(m.pago.monto) : 0;
                const bloqueado = ocupadoId === m.id;

                return (
                  <div
                    key={m.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-hairline)',
                      borderLeft: pagado
                        ? '3px solid var(--accent-ok)'
                        : '3px solid var(--accent-gold)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <span
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: 'var(--ink-primary)',
                          }}
                        >
                          {m.nombre}
                          {m.es_propietario ? ' (Titular)' : ''}
                        </span>
                        <span
                          style={{
                            fontSize: 13,
                            color: 'var(--ink-secondary)',
                            display: 'block',
                            marginTop: 2,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          Cuota anual:{' '}
                          <strong style={{ color: 'var(--accent-gold)' }}>
                            {formatBerries(cuota)}
                          </strong>
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={bloqueado}
                        onClick={() => onTogglePago(m)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          minHeight: 40,
                          padding: '0 12px',
                          borderRadius: 'var(--radius-control)',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: bloqueado ? 'wait' : 'pointer',
                          background: pagado
                            ? 'rgba(16, 185, 129, 0.14)'
                            : 'var(--accent-primary)',
                          color: pagado
                            ? '#6ee7b7'
                            : 'var(--accent-primary-ink)',
                          border: pagado
                            ? '1px solid rgba(16, 185, 129, 0.45)'
                            : 'none',
                          flexShrink: 0,
                        }}
                      >
                        {pagado ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <Circle size={15} />
                        )}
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
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                        gap: 8,
                        marginTop: 10,
                        paddingTop: 8,
                        borderTop: '1px solid var(--border-hairline)',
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
                            minHeight: 38,
                            padding: '0 10px',
                            background: 'var(--bg-elevated)',
                            border: '1px solid var(--border-hairline)',
                            borderRadius: 'var(--radius-control)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            color: 'var(--accent-ok)',
                            fontSize: 12,
                            fontWeight: 600,
                            textDecoration: 'none',
                            marginRight: 'auto',
                          }}
                        >
                          <Smartphone size={15} /> Recordar
                        </a>
                      )}

                      <button
                        type="button"
                        disabled={bloqueado}
                        onClick={() => onEditarMiembro(m)}
                        aria-label={`Editar ${m.nombre}`}
                        style={{
                          minWidth: 38,
                          minHeight: 38,
                          background: 'var(--bg-elevated)',
                          border: '1px solid var(--border-hairline)',
                          borderRadius: 'var(--radius-control)',
                          color: 'var(--ink-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <Edit2 size={15} />
                      </button>

                      {!m.es_propietario && (
                        <button
                          type="button"
                          disabled={bloqueado}
                          onClick={() => onEliminarMiembro(m)}
                          aria-label={`Eliminar ${m.nombre}`}
                          style={{
                            minWidth: 38,
                            minHeight: 38,
                            background: 'var(--bg-elevated)',
                            border: '1px solid var(--border-hairline)',
                            borderRadius: 'var(--radius-control)',
                            color: 'var(--accent-danger)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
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
                  width: '100%',
                  marginTop: 12,
                  minHeight: 40,
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 'var(--radius-control)',
                  color: 'var(--accent-primary)',
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <RefreshCw size={14} />
                {`Iniciar ciclo ${new Date().getFullYear() + 1}`}
              </button>
            )}
          </section>
        );
      })}
    </>
  );
}