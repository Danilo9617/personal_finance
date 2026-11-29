import React from 'react';
import {
  CheckCircle2,
  Circle,
  Smartphone,
  Shield,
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
      ? Math.min(100, Math.round((totalAportadoEnCaja / totalAnualRequerido) * 100))
      : 0;

  return (
    <>
      {/* Resumen Fondo Compartido */}
      <div
        style={{
          background: '#121216',
          border: '1px solid rgba(255, 255, 255, 0.09)',
          borderRadius: 18,
          padding: 16,
          marginBottom: 18,
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.45)',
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
            <Shield size={16} color="#38bdf8" /> Fondo de Suscripciones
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
            <Plus size={15} /> Servicio
          </button>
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
              Recaudado en reserva
            </span>
            <span
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: '#10b981',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(totalAportadoEnCaja)}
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
              Pendiente por cobrar
            </span>
            <span
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: saldoPendienteTotal > 0 ? '#eab308' : '#a1a1aa',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatBerries(saldoPendienteTotal)}
            </span>
          </div>
        </div>

        {/* Barra de progreso */}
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
            <span>Cobertura anual</span>
            <span style={{ color: '#e4e4e7', fontWeight: 700 }}>{porcentajeRecaudado}%</span>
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
                width: `${porcentajeRecaudado}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #2563eb, #38bdf8)',
                borderRadius: 99,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>
      </div>

      {/* Tarjetas por Servicio */}
      {servicios.map((servicio) => {
        const miembrosServ = datos.filter(
          (m) => String(m.servicio_id).trim() === String(servicio.id).trim()
        );
        const esSpotify = String(servicio.nombre || '').toLowerCase().includes('spotify');
        const { fechaFormateada, diasRestantes, mesesRestantes } =
          calcularCuentaRegresiva(servicio);

        const reservaSugerida =
          Number(servicio.costo_mensual || 0) * mesesRestantes;

        return (
          <div
            key={servicio.id}
            style={{
              marginBottom: 22,
              background: '#121216',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: 18,
              padding: 16,
              boxShadow: '0 12px 28px rgba(0, 0, 0, 0.4)',
            }}
          >
            {/* Cabecera del Servicio */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 12,
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: esSpotify ? '#10b981' : '#f43f5e',
                    boxShadow: esSpotify
                      ? '0 0 8px rgba(16, 185, 129, 0.5)'
                      : '0 0 8px rgba(244, 63, 94, 0.5)',
                    flexShrink: 0,
                  }}
                />
                <div>
                  <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#f4f4f5' }}>
                    {servicio.nombre}
                  </h2>
                  <span style={{ fontSize: 12, color: '#a1a1aa' }}>
                    {miembrosServ.length} cupos · Débito día {servicio.dia_corte_banco} ({formatBerries(servicio.costo_mensual)}/mes)
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => onEditarServicio(servicio)}
                  aria-label="Configurar servicio"
                  style={{
                    background: '#1c1c22',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    color: '#d4d4d8',
                    minWidth: 40,
                    minHeight: 40,
                    borderRadius: 10,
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
                    background: '#2563eb',
                    border: 'none',
                    color: '#ffffff',
                    minHeight: 40,
                    padding: '0 12px',
                    borderRadius: 10,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={15} /> Cupo
                </button>
              </div>
            </div>

            {/* Banner fecha corte, reserva y alarma -5d */}
            <div
              style={{
                background: '#09090b',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: 12,
                padding: '10px 12px',
                marginBottom: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={15} color="#38bdf8" />
                  <span style={{ fontSize: 12, color: '#d4d4d8' }}>
                    Corte anual: <strong style={{ color: '#f4f4f5' }}>{fechaFormateada}</strong>
                  </span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#10b981' }}>
                  {diasRestantes !== null ? `${diasRestantes} días` : '--'}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 8,
                  borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                  gap: 8,
                }}
              >
                {reservaSugerida > 0 ? (
                  <span style={{ fontSize: 12, color: '#a1a1aa' }}>
                    Reserva ({mesesRestantes}m):{' '}
                    <strong style={{ color: '#eab308', fontVariantNumeric: 'tabular-nums' }}>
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
                      background: 'rgba(56, 189, 248, 0.12)',
                      border: '1px solid rgba(56, 189, 248, 0.3)',
                      borderRadius: 8,
                      color: '#38bdf8',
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

            {/* Lista de Integrantes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {miembrosServ.map((m) => {
                const pagado = m.pago?.pagado;
                const cuota = m.pago ? Number(m.pago.monto) : 0;

                return (
                  <div
                    key={m.id}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      background: pagado ? '#09090b' : '#18140b',
                      border: pagado
                        ? '1px solid rgba(255, 255, 255, 0.06)'
                        : '1px solid rgba(234, 179, 8, 0.4)',
                      borderLeft: pagado ? '3px solid #10b981' : '3px solid #eab308',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 14, fontWeight: 700, color: '#f4f4f5' }}>
                            {m.nombre}
                          </span>
                          {m.es_propietario && (
                            <span
                              style={{
                                fontSize: 11,
                                background: 'rgba(56, 189, 248, 0.15)',
                                border: '1px solid rgba(56, 189, 248, 0.35)',
                                padding: '1px 6px',
                                borderRadius: 5,
                                color: '#38bdf8',
                                fontWeight: 700,
                              }}
                            >
                              Titular
                            </span>
                          )}
                        </div>
                        <span
                          style={{
                            fontSize: 13,
                            color: '#d4d4d8',
                            display: 'block',
                            marginTop: 2,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          Cuota anual: <strong style={{ color: '#eab308' }}>{formatBerries(cuota)}</strong>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onTogglePago(m)}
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
                          background: pagado ? '#064e3b' : '#2563eb',
                          color: pagado ? '#6ee7b7' : '#ffffff',
                          border: pagado ? '1px solid #10b981' : 'none',
                          flexShrink: 0,
                        }}
                      >
                        {pagado ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                        {pagado ? 'Al día' : m.es_propietario ? 'Apartar' : 'Cobrar'}
                      </button>
                    </div>

                    {/* Acciones táctiles del integrante */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                        gap: 8,
                        marginTop: 10,
                        paddingTop: 8,
                        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                      }}
                    >
                      {!m.es_propietario && !pagado && m.telefono && (
                        <a
                          href={`https://wa.me/57${String(m.telefono).replace(/\D/g, '')}?text=Hola%20${encodeURIComponent(
                            m.nombre
                          )},%20te%20recuerdo%20la%20cuota%20anual%20de%20${encodeURIComponent(
                            servicio.nombre
                          )}%20por%20${encodeURIComponent(formatBerries(cuota))}.`}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            minHeight: 40,
                            padding: '0 10px',
                            background: '#064e3b',
                            border: '1px solid rgba(16, 185, 129, 0.35)',
                            borderRadius: 8,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            color: '#6ee7b7',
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
                        onClick={() => onEditarMiembro(m)}
                        aria-label="Editar integrante"
                        style={{
                          minWidth: 40,
                          minHeight: 40,
                          background: '#1c1c22',
                          border: 'none',
                          borderRadius: 8,
                          color: '#d4d4d8',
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
                          onClick={() => onEliminarMiembro(m)}
                          aria-label="Eliminar integrante"
                          style={{
                            minWidth: 40,
                            minHeight: 40,
                            background: '#1c1c22',
                            border: 'none',
                            borderRadius: 8,
                            color: '#f43f5e',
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

            {/* Botón para renovar ciclo anual */}
            {miembrosServ.length > 0 && (
              <button
                type="button"
                onClick={() => onRenovarCiclo(servicio, miembrosServ)}
                style={{
                  width: '100%',
                  marginTop: 12,
                  minHeight: 42,
                  background: '#09090b',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: 10,
                  color: '#38bdf8',
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  cursor: 'pointer',
                }}
              >
                <RefreshCw size={14} /> Iniciar nuevo ciclo anual ({new Date().getFullYear() + 1})
              </button>
            )}
          </div>
        );
      })}
    </>
  );
}