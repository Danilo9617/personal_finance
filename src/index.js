import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { RefreshCw, Check, AlertCircle, Bell } from 'lucide-react';
import './theme.css';
import { getSheetsData, sendSheetsAction } from './services/sheets';
import {
  parseSheetBool,
  getUrgenciaGastoMes,
  calcularCuentaRegresiva,
  formatBerries,
} from './utils/finance';
import PersonalExpensesTab from './components/PersonalExpensesTab';
import SubscriptionsTab from './components/SubscriptionsTab';
import CalendarTab from './components/CalendarTab';
import {
  GastoModal,
  MiembroModal,
  ServicioModal,
  ConfirmModal,
} from './components/Modals';

function App() {
  const [datos, setDatos] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [gastosPersonales, setGastosPersonales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [ocupadoId, setOcupadoId] = useState(null);
  const [estadoSync, setEstadoSync] = useState(null);

  const [vistaActiva, setVistaActiva] = useState(() => {
    try {
      return window.sessionStorage.getItem('blackleg_tab') || 'personales';
    } catch {
      return 'personales';
    }
  });

  const cambiarVista = (tab) => {
    setVistaActiva(tab);
    try {
      window.sessionStorage.setItem('blackleg_tab', tab);
    } catch {
      // Ignorar restricciones de almacenamiento
    }
  };

  const [modalGasto, setModalGasto] = useState({ abierto: false, item: null });
  const [modalMiembro, setModalMiembro] = useState({
    abierto: false,
    item: null,
    servicioId: '',
  });
  const [modalServicio, setModalServicio] = useState({
    abierto: false,
    item: null,
  });
  const [confirmModal, setConfirmModal] = useState({
    abierto: false,
    titulo: '',
    mensaje: '',
    textoConfirmar: 'Confirmar',
    colorBoton: 'var(--accent-danger)',
    onConfirm: () => {},
  });

  const mostrarAviso = useCallback((tipo, texto) => {
    setEstadoSync({ tipo, texto });
    if (tipo !== 'info') {
      window.setTimeout(() => {
        setEstadoSync((actual) => (actual?.texto === texto ? null : actual));
      }, 3200);
    }
  }, []);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const sheets = await getSheetsData();
      const keys = Object.keys(sheets || {});
      const getSheet = (name) => {
        const key = keys.find(
          (k) => k.trim().toLowerCase() === name.toLowerCase()
        );
        return key ? sheets[key] : [];
      };

      const servs = getSheet('servicios');
      const miemb = getSheet('miembros');
      const pags = getSheet('pagos_anuales');
      const pers = getSheet('gastos_personales');

      setServicios(servs);

      const combinados = miemb.map((m) => {
        const idMiembro = String(m.id || '').trim().toLowerCase();
        const pagosMiembro = pags.filter(
          (p) => String(p.miembro_id || '').trim().toLowerCase() === idMiembro
        );
        pagosMiembro.sort(
          (a, b) => (Number(b.anio) || 0) - (Number(a.anio) || 0)
        );
        const pagoAsociado = pagosMiembro[0] || null;

        return {
          ...m,
          servicio_id: String(m.servicio_id || '').trim(),
          es_propietario: parseSheetBool(m.es_propietario),
          pago: {
            id: pagoAsociado?.id || `p_${m.id}`,
            anio: Number(pagoAsociado?.anio || new Date().getFullYear()),
            monto: Number(pagoAsociado?.monto || 0),
            pagado: parseSheetBool(pagoAsociado?.pagado),
          },
        };
      });

      setDatos(combinados);

      const gastosNorm = pers
        .map((g) => ({
          ...g,
          monto: Number(g.monto || 0),
          dia_pago: Number(g.dia_pago || 1),
          activo: parseSheetBool(g.activo),
          pagado_este_mes: parseSheetBool(g.pagado_este_mes),
        }))
        .sort((a, b) => a.dia_pago - b.dia_pago);

      setGastosPersonales(gastosNorm);
    } catch (err) {
      console.error(err);
      mostrarAviso('error', 'No se pudo conectar con Google Sheets');
    } finally {
      setCargando(false);
    }
  }, [mostrarAviso]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const alertas5Dias = useMemo(() => {
    const hoy = new Date();
    const hoyLimpio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

    const personales = gastosPersonales
      .filter((g) => {
        const urg = getUrgenciaGastoMes(g, hoy);
        return urg === 'proximo' || urg === 'vencido';
      })
      .map((g) => {
        const ultimoDia = new Date(
          hoy.getFullYear(),
          hoy.getMonth() + 1,
          0
        ).getDate();
        const diaSeguro = Math.min(
          Math.max(1, Number(g.dia_pago || 1)),
          ultimoDia
        );
        const fechaVenc = new Date(hoy.getFullYear(), hoy.getMonth(), diaSeguro);
        const diff = Math.ceil((fechaVenc - hoyLimpio) / (1000 * 60 * 60 * 24));

        return {
          id: `gp-${g.id}`,
          titulo: g.nombre,
          monto: g.monto,
          etiqueta:
            diff < 0
              ? `Vencido (${Math.abs(diff)}d)`
              : diff === 0
              ? 'Vence hoy'
              : `En ${diff}d`,
          vencido: diff < 0,
        };
      });

    const cortesAnuales = servicios
      .map((s) => {
        const { diasRestantes, mesesRestantes } = calcularCuentaRegresiva(s, hoy);
        return { s, diasRestantes, mesesRestantes };
      })
      .filter(({ diasRestantes }) => diasRestantes !== null && diasRestantes <= 5)
      .map(({ s, diasRestantes, mesesRestantes }) => ({
        id: `srv-${s.id}`,
        titulo: `Corte anual ${s.nombre}`,
        monto: Number(s.costo_mensual || 0) * Math.max(1, mesesRestantes),
        etiqueta:
          diasRestantes < 0
            ? 'Vencido'
            : diasRestantes === 0
            ? 'Hoy'
            : `En ${diasRestantes}d`,
        vencido: diasRestantes < 0,
      }));

    return [...personales, ...cortesAnuales];
  }, [gastosPersonales, servicios]);

  const handleTogglePagoGasto = async (gasto) => {
    if (ocupadoId) return;
    const prev = [...gastosPersonales];
    const nuevoEstado = !gasto.pagado_este_mes;
    setOcupadoId(gasto.id);
    setGastosPersonales((list) =>
      list.map((g) =>
        g.id === gasto.id ? { ...g, pagado_este_mes: nuevoEstado } : g
      )
    );
    mostrarAviso('info', 'Registrando asiento...');
    try {
      await sendSheetsAction('gastos_personales', 'update', {
        id: gasto.id,
        pagado_este_mes: nuevoEstado,
      });
      mostrarAviso('ok', 'Asiento actualizado');
    } catch (e) {
      console.error(e);
      setGastosPersonales(prev);
      mostrarAviso('error', 'No se pudo guardar; se revirtió el cambio');
    } finally {
      setOcupadoId(null);
    }
  };

  const handleToggleActivoGasto = async (gasto) => {
    if (ocupadoId) return;
    const prev = [...gastosPersonales];
    const nuevoActivo = !gasto.activo;
    setOcupadoId(gasto.id);
    setGastosPersonales((list) =>
      list.map((g) => (g.id === gasto.id ? { ...g, activo: nuevoActivo } : g))
    );
    mostrarAviso('info', 'Actualizando...');
    try {
      await sendSheetsAction('gastos_personales', 'update', {
        id: gasto.id,
        activo: nuevoActivo,
      });
      mostrarAviso('ok', nuevoActivo ? 'Reactivado' : 'Pausado');
    } catch (e) {
      console.error(e);
      setGastosPersonales(prev);
      mostrarAviso('error', 'Error al actualizar');
    } finally {
      setOcupadoId(null);
    }
  };

  const handleSaveGasto = async (payload) => {
    setModalGasto({ abierto: false, item: null });
    setOcupadoId(payload.id || 'nuevo_gasto');
    mostrarAviso('info', 'Guardando...');
    try {
      if (payload.id) {
        setGastosPersonales((list) =>
          list
            .map((g) => (g.id === payload.id ? { ...g, ...payload } : g))
            .sort((a, b) => a.dia_pago - b.dia_pago)
        );
        await sendSheetsAction('gastos_personales', 'update', payload);
      } else {
        const nuevo = {
          ...payload,
          id: `gp_${Date.now()}`,
          pagado_este_mes: false,
        };
        setGastosPersonales((list) =>
          [...list, nuevo].sort((a, b) => a.dia_pago - b.dia_pago)
        );
        await sendSheetsAction('gastos_personales', 'insert', nuevo);
      }
      mostrarAviso('ok', 'Guardado en el libro');
    } catch (e) {
      console.error(e);
      mostrarAviso('error', 'Error al guardar');
      await cargarDatos();
    } finally {
      setOcupadoId(null);
    }
  };

  const handleEliminarGasto = (gasto) => {
    setConfirmModal({
      abierto: true,
      titulo: 'Eliminar obligación',
      mensaje: `¿Eliminar "${gasto.nombre}" del libro mensual?`,
      textoConfirmar: 'Eliminar',
      colorBoton: 'var(--accent-danger)',
      onConfirm: async () => {
        if (ocupadoId) return;
        const prev = [...gastosPersonales];
        setOcupadoId(gasto.id);
        setGastosPersonales((list) => list.filter((g) => g.id !== gasto.id));
        mostrarAviso('info', 'Eliminando...');
        try {
          await sendSheetsAction('gastos_personales', 'delete', {
            id: gasto.id,
          });
          mostrarAviso('ok', 'Eliminado');
        } catch (e) {
          console.error(e);
          setGastosPersonales(prev);
          mostrarAviso('error', 'Error al eliminar');
        } finally {
          setOcupadoId(null);
        }
      },
    });
  };

  const handleReiniciarMes = () => {
    setConfirmModal({
      abierto: true,
      titulo: 'Abrir nuevo mes',
      mensaje:
        'Todas las obligaciones activas pasarán a estado pendiente para el mes en curso.',
      textoConfirmar: 'Abrir mes',
      colorBoton: 'var(--accent-brass)',
      onConfirm: async () => {
        if (ocupadoId) return;
        const afectados = gastosPersonales.filter(
          (g) => g.activo && g.pagado_este_mes
        );
        setOcupadoId('reiniciar_mes');
        setGastosPersonales((list) =>
          list.map((g) => (g.activo ? { ...g, pagado_este_mes: false } : g))
        );
        mostrarAviso('info', 'Reiniciando mes...');
        try {
          const resultados = await Promise.allSettled(
            afectados.map((g) =>
              sendSheetsAction('gastos_personales', 'update', {
                id: g.id,
                pagado_este_mes: false,
              })
            )
          );
          const fallos = resultados.filter((r) => r.status === 'rejected').length;
          if (fallos > 0) {
            mostrarAviso('error', `Hubo ${fallos} error(es) al reiniciar`);
            await cargarDatos();
          } else {
            mostrarAviso('ok', 'Nuevo mes abierto');
          }
        } finally {
          setOcupadoId(null);
        }
      },
    });
  };

  const handleTogglePagoSuscripcion = async (miembro) => {
    if (ocupadoId) return;
    const prev = [...datos];
    const nuevoEstado = !miembro.pago.pagado;
    setOcupadoId(miembro.id);
    setDatos((list) =>
      list.map((m) =>
        m.id === miembro.id
          ? { ...m, pago: { ...m.pago, pagado: nuevoEstado } }
          : m
      )
    );
    mostrarAviso('info', 'Guardando aporte...');
    try {
      await sendSheetsAction('pagos_anuales', 'update', {
        id: miembro.pago.id,
        pagado: nuevoEstado,
      });
      mostrarAviso('ok', nuevoEstado ? 'Aporte registrado' : 'Pendiente');
    } catch (e) {
      console.error(e);
      setDatos(prev);
      mostrarAviso('error', 'Error al guardar');
    } finally {
      setOcupadoId(null);
    }
  };

  const handleSaveMiembro = async (payload) => {
    setModalMiembro({ abierto: false, item: null, servicioId: '' });
    setOcupadoId(payload.id || 'nuevo_miembro');
    mostrarAviso('info', 'Guardando cupo...');
    try {
      if (payload.id) {
        setDatos((list) =>
          list.map((m) =>
            m.id === payload.id
              ? {
                  ...m,
                  nombre: payload.nombre,
                  telefono: payload.telefono,
                  es_propietario: payload.es_propietario,
                  pago: { ...m.pago, monto: payload.monto_anual },
                }
              : m
          )
        );
        await Promise.all([
          sendSheetsAction('miembros', 'update', {
            id: payload.id,
            nombre: payload.nombre,
            telefono: payload.telefono,
            es_propietario: payload.es_propietario,
          }),
          sendSheetsAction('pagos_anuales', 'update', {
            id: payload.pagoId,
            monto: payload.monto_anual,
          }),
        ]);
      } else {
        const nuevoId = `m_${Date.now()}`;
        const nuevoPagoId = `p_${Date.now()}`;
        const anioActual = new Date().getFullYear();

        const nuevoMiembro = {
          id: nuevoId,
          nombre: payload.nombre,
          telefono: payload.telefono,
          servicio_id: payload.servicio_id,
          es_propietario: payload.es_propietario,
        };
        const nuevoPago = {
          id: nuevoPagoId,
          miembro_id: nuevoId,
          anio: anioActual,
          pagado: false,
          monto: payload.monto_anual,
        };

        setDatos((list) => [...list, { ...nuevoMiembro, pago: nuevoPago }]);
        await Promise.all([
          sendSheetsAction('miembros', 'insert', nuevoMiembro),
          sendSheetsAction('pagos_anuales', 'insert', nuevoPago),
        ]);
      }
      mostrarAviso('ok', 'Cupo guardado');
    } catch (e) {
      console.error(e);
      mostrarAviso('error', 'Error al guardar cupo');
      await cargarDatos();
    } finally {
      setOcupadoId(null);
    }
  };

  const handleEliminarMiembro = (miembro) => {
    setConfirmModal({
      abierto: true,
      titulo: 'Retirar cupo',
      mensaje: `¿Eliminar a ${miembro.nombre} de esta suscripción?`,
      textoConfirmar: 'Retirar',
      colorBoton: 'var(--accent-danger)',
      onConfirm: async () => {
        if (ocupadoId) return;
        const prev = [...datos];
        setOcupadoId(miembro.id);
        setDatos((list) => list.filter((m) => m.id !== miembro.id));
        mostrarAviso('info', 'Eliminando...');
        try {
          await sendSheetsAction('miembros', 'delete', { id: miembro.id });
          mostrarAviso('ok', 'Cupo retirado');
        } catch (e) {
          console.error(e);
          setDatos(prev);
          mostrarAviso('error', 'Error al eliminar');
        } finally {
          setOcupadoId(null);
        }
      },
    });
  };

  const handleSaveServicio = async (payload) => {
    setModalServicio({ abierto: false, item: null });
    setOcupadoId(payload.id || 'nuevo_servicio');
    mostrarAviso('info', 'Guardando servicio...');
    try {
      if (payload.id) {
        setServicios((list) =>
          list.map((s) => (s.id === payload.id ? { ...s, ...payload } : s))
        );
        await sendSheetsAction('servicios', 'update', payload);
      } else {
        const nuevoServicio = {
          ...payload,
          id: `srv_${Date.now()}`,
        };
        setServicios((list) => [...list, nuevoServicio]);
        await sendSheetsAction('servicios', 'insert', nuevoServicio);
      }
      mostrarAviso('ok', 'Servicio guardado');
    } catch (e) {
      console.error(e);
      mostrarAviso('error', 'Error al guardar servicio');
      await cargarDatos();
    } finally {
      setOcupadoId(null);
    }
  };

  const handleRenovarCiclo = (servicio, miembrosServ) => {
    const nuevoAnio = new Date().getFullYear() + 1;
    setConfirmModal({
      abierto: true,
      titulo: `Ciclo ${nuevoAnio}`,
      mensaje: `Se abrirá el periodo ${nuevoAnio} para ${miembrosServ.length} cupos de ${servicio.nombre}.`,
      textoConfirmar: `Abrir ${nuevoAnio}`,
      colorBoton: 'var(--accent-ok)',
      onConfirm: async () => {
        if (ocupadoId) return;
        setOcupadoId(`renovar_${servicio.id}`);
        mostrarAviso('info', `Abriendo ciclo ${nuevoAnio}...`);
        try {
          const resultados = await Promise.allSettled(
            miembrosServ.map((m, idx) =>
              sendSheetsAction('pagos_anuales', 'insert', {
                id: `p_${Date.now()}_${idx}`,
                miembro_id: m.id,
                anio: nuevoAnio,
                pagado: false,
                monto: m.pago?.monto || 0,
              })
            )
          );
          const fallos = resultados.filter((r) => r.status === 'rejected').length;
          await cargarDatos();
          if (fallos > 0) {
            mostrarAviso('error', `Ciclo abierto con ${fallos} error(es)`);
          } else {
            mostrarAviso('ok', `Ciclo ${nuevoAnio} listo`);
          }
        } finally {
          setOcupadoId(null);
        }
      },
    });
  };

  const fechaHoyTexto = new Date().toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      style={{
        minHeight: '100dvh',
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--ink-primary)',
      }}
    >
      <div
        style={{
          maxWidth: 500,
          margin: '0 auto',
          paddingTop: 'max(20px, env(safe-area-inset-top))',
          paddingBottom: 'calc(48px + env(safe-area-inset-bottom))',
          paddingLeft: 18,
          paddingRight: 18,
        }}
      >
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            paddingBottom: 16,
            borderBottom: '1px solid var(--border-strong)',
            gap: 12,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 11,
                color: 'var(--accent-brass)',
                fontWeight: 600,
                marginBottom: 4,
              }}
            >
              {cargando ? 'Sincronizando libro...' : `N.º 03 — ${fechaHoyTexto}`}
            </div>
            <h1
              style={{
                margin: 0,
                fontFamily: 'var(--font-editorial)',
                fontSize: 32,
                fontWeight: 400,
                lineHeight: 1.05,
                color: 'var(--ink-primary)',
                overflowWrap: 'break-word',
              }}
            >
              Black Leg Ledger
            </h1>
          </div>

          <button
            type="button"
            onClick={cargarDatos}
            disabled={cargando}
            aria-label="Sincronizar libro"
            style={{
              background: 'transparent',
              border: '1px solid var(--border-strong)',
              borderRadius: 'var(--radius-control)',
              minWidth: 38,
              minHeight: 38,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--ink-secondary)',
              cursor: cargando ? 'wait' : 'pointer',
              opacity: cargando ? 0.5 : 1,
              flexShrink: 0,
            }}
          >
            <RefreshCw size={15} />
          </button>
        </header>

        <nav
          aria-label="Capítulos"
          style={{
            display: 'flex',
            borderBottom: '1px solid var(--border-hairline)',
            marginBottom: 22,
          }}
        >
          {[
            { id: 'personales', label: 'I. Obligaciones' },
            { id: 'lista', label: 'II. Suscripciones' },
            { id: 'calendario', label: 'III. Agenda' },
          ].map((tab) => {
            const activa = vistaActiva === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={activa ? 'page' : undefined}
                onClick={() => cambiarVista(tab.id)}
                style={{
                  flex: 1,
                  minHeight: 42,
                  background: 'transparent',
                  border: 'none',
                  borderBottom: activa
                    ? '2px solid var(--accent-brass)'
                    : '2px solid transparent',
                  color: activa ? 'var(--ink-primary)' : 'var(--ink-muted)',
                  fontSize: 13,
                  fontWeight: activa ? 600 : 400,
                  cursor: 'pointer',
                  padding: '0 4px',
                  marginBottom: -1,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {!cargando && alertas5Dias.length > 0 && (
          <section
            aria-label="Avisos de vencimiento"
            style={{
              padding: '12px 14px',
              marginBottom: 20,
              background: 'var(--bg-surface)',
              borderLeft: '2px solid var(--accent-brass)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--accent-brass)',
                marginBottom: 8,
              }}
            >
              <Bell size={13} /> Próximos vencimientos (5 días)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {alertas5Dias.map((a) => (
                <div
                  key={a.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    gap: 10,
                    fontSize: 13,
                    color: 'var(--ink-primary)',
                  }}
                >
                  <span style={{ overflowWrap: 'break-word' }}>{a.titulo}</span>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 10,
                      flexShrink: 0,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    <span style={{ color: 'var(--ink-secondary)' }}>
                      {formatBerries(a.monto)}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: a.vencido
                          ? 'var(--accent-danger)'
                          : 'var(--accent-brass)',
                      }}
                    >
                      {a.etiqueta}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {estadoSync && (
          <div
            role="status"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '9px 12px',
              marginBottom: 18,
              fontSize: 12,
              background: 'var(--bg-surface)',
              color:
                estadoSync.tipo === 'error'
                  ? 'var(--accent-danger)'
                  : estadoSync.tipo === 'ok'
                  ? 'var(--accent-ok)'
                  : 'var(--ink-secondary)',
              borderLeft:
                estadoSync.tipo === 'error'
                  ? '2px solid var(--accent-danger)'
                  : estadoSync.tipo === 'ok'
                  ? '2px solid var(--accent-ok)'
                  : '2px solid var(--accent-brass)',
            }}
          >
            {estadoSync.tipo === 'error' ? (
              <AlertCircle size={14} />
            ) : (
              <Check size={14} />
            )}
            <span>{estadoSync.texto}</span>
          </div>
        )}

        {vistaActiva === 'personales' && (
          <PersonalExpensesTab
            gastos={gastosPersonales}
            ocupadoId={ocupadoId}
            onNuevoGasto={() => setModalGasto({ abierto: true, item: null })}
            onEditarGasto={(item) => setModalGasto({ abierto: true, item })}
            onEliminarGasto={handleEliminarGasto}
            onTogglePago={handleTogglePagoGasto}
            onToggleActivo={handleToggleActivoGasto}
            onReiniciarMes={handleReiniciarMes}
          />
        )}

        {vistaActiva === 'lista' && (
          <SubscriptionsTab
            servicios={servicios}
            datos={datos}
            ocupadoId={ocupadoId}
            onNuevoServicio={() =>
              setModalServicio({ abierto: true, item: null })
            }
            onEditarServicio={(item) =>
              setModalServicio({ abierto: true, item })
            }
            onNuevoMiembro={(servicioId) =>
              setModalMiembro({ abierto: true, item: null, servicioId })
            }
            onEditarMiembro={(item) =>
              setModalMiembro({
                abierto: true,
                item,
                servicioId: item.servicio_id,
              })
            }
            onEliminarMiembro={handleEliminarMiembro}
            onTogglePago={handleTogglePagoSuscripcion}
            onRenovarCiclo={handleRenovarCiclo}
          />
        )}

        {vistaActiva === 'calendario' && (
          <CalendarTab
            servicios={servicios}
            gastosPersonales={gastosPersonales}
          />
        )}

        <GastoModal
          abierto={modalGasto.abierto}
          gastoEdicion={modalGasto.item}
          onClose={() => setModalGasto({ abierto: false, item: null })}
          onSave={handleSaveGasto}
        />

        <MiembroModal
          abierto={modalMiembro.abierto}
          miembroEdicion={modalMiembro.item}
          servicioIdDefecto={modalMiembro.servicioId}
          onClose={() =>
            setModalMiembro({ abierto: false, item: null, servicioId: '' })
          }
          onSave={handleSaveMiembro}
        />

        <ServicioModal
          abierto={modalServicio.abierto}
          servicioEdicion={modalServicio.item}
          onClose={() => setModalServicio({ abierto: false, item: null })}
          onSave={handleSaveServicio}
        />

        <ConfirmModal
          abierto={confirmModal.abierto}
          titulo={confirmModal.titulo}
          mensaje={confirmModal.mensaje}
          textoConfirmar={confirmModal.textoConfirmar}
          colorBoton={confirmModal.colorBoton}
          onClose={() => setConfirmModal((c) => ({ ...c, abierto: false }))}
          onConfirm={confirmModal.onConfirm}
        />
      </div>
    </div>
  );
}

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);