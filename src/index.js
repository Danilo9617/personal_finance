import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { RefreshCw, CheckCircle2, AlertCircle, BellRing } from 'lucide-react';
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

function BlackLegEmblem() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Solapa de traje sastre y corbata azul cobalto */}
      <path
        d="M5 4L12 14L19 4"
        stroke="#e4e4e7"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 13L10.4 17.5L12 20L13.6 17.5L12 13Z"
        fill="#38bdf8"
      />
      {/* Trazo sutil de ceja en espiral dorada */}
      <path
        d="M6.5 8.5C8.5 7 11.2 7.2 12.2 8.7C12.8 9.6 12.1 10.7 11.1 10.6C10.3 10.5 9.9 9.8 10.3 9.2"
        stroke="#eab308"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function App() {
  const [datos, setDatos] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [gastosPersonales, setGastosPersonales] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [estadoSync, setEstadoSync] = useState(null);

  const [vistaActiva, setVistaActiva] = useState('personales');

  const [modalGasto, setModalGasto] = useState({ abierto: false, item: null });
  const [modalMiembro, setModalMiembro] = useState({
    abierto: false,
    item: null,
    servicioId: '',
  });
  const [modalServicio, setModalServicio] = useState({ abierto: false, item: null });
  const [confirmModal, setConfirmModal] = useState({
    abierto: false,
    titulo: '',
    mensaje: '',
    textoConfirmar: 'Confirmar',
    colorBoton: '#f43f5e',
    onConfirm: () => {},
  });

  const mostrarAviso = (tipo, texto) => {
    setEstadoSync({ tipo, texto });
    if (tipo !== 'info') {
      setTimeout(() => setEstadoSync(null), 3200);
    }
  };

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const sheets = await getSheetsData();

      const keys = Object.keys(sheets);
      const getSheet = (name) => {
        const key = keys.find((k) => k.trim().toLowerCase() === name.toLowerCase());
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
        pagosMiembro.sort((a, b) => (Number(b.anio) || 0) - (Number(a.anio) || 0));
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
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Alertas automáticas a <= 5 días (mensuales y cortes anuales)
  const alertas5Dias = useMemo(() => {
    const hoy = new Date();
    const diaHoy = hoy.getDate();

    const personales = gastosPersonales
      .filter((g) => {
        const urg = getUrgenciaGastoMes(g, hoy);
        return urg === 'proximo' || urg === 'vencido';
      })
      .map((g) => {
        const diff = Number(g.dia_pago) - diaHoy;
        return {
          id: `gp-${g.id}`,
          titulo: g.nombre,
          monto: g.monto,
          etiqueta:
            diff < 0
              ? `Venció hace ${Math.abs(diff)}d`
              : diff === 0
              ? 'Vence hoy'
              : `En ${diff} ${diff === 1 ? 'día' : 'días'}`,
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
            ? 'Corte vencido'
            : diasRestantes === 0
            ? 'Corte hoy'
            : `En ${diasRestantes} ${diasRestantes === 1 ? 'día' : 'días'}`,
        vencido: diasRestantes < 0,
      }));

    return [...personales, ...cortesAnuales];
  }, [gastosPersonales, servicios]);

  // --- ACCIONES GASTOS PERSONALES ---
  const handleTogglePagoGasto = async (gasto) => {
    const prev = [...gastosPersonales];
    const nuevoEstado = !gasto.pagado_este_mes;
    setGastosPersonales((list) =>
      list.map((g) => (g.id === gasto.id ? { ...g, pagado_este_mes: nuevoEstado } : g))
    );
    mostrarAviso('info', 'Guardando en Sheets...');
    try {
      await sendSheetsAction('gastos_personales', 'update', {
        id: gasto.id,
        pagado_este_mes: nuevoEstado,
      });
      mostrarAviso('ok', 'Pago actualizado');
    } catch (e) {
      setGastosPersonales(prev);
      mostrarAviso('error', 'Error al guardar, se revirtió el cambio');
    }
  };

  const handleToggleActivoGasto = async (gasto) => {
    const prev = [...gastosPersonales];
    const nuevoActivo = !gasto.activo;
    setGastosPersonales((list) =>
      list.map((g) => (g.id === gasto.id ? { ...g, activo: nuevoActivo } : g))
    );
    mostrarAviso('info', 'Guardando...');
    try {
      await sendSheetsAction('gastos_personales', 'update', {
        id: gasto.id,
        activo: nuevoActivo,
      });
      mostrarAviso('ok', nuevoActivo ? 'Obligación activada' : 'Obligación pausada');
    } catch (e) {
      setGastosPersonales(prev);
      mostrarAviso('error', 'No se pudo actualizar');
    }
  };

  const handleSaveGasto = async (payload) => {
    setModalGasto({ abierto: false, item: null });
    mostrarAviso('info', 'Guardando obligación...');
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
      mostrarAviso('ok', 'Guardado en Sheets');
    } catch (e) {
      mostrarAviso('error', 'Error al guardar en Sheets');
      cargarDatos();
    }
  };

  const handleEliminarGasto = (gasto) => {
    setConfirmModal({
      abierto: true,
      titulo: 'Eliminar obligación',
      mensaje: `¿Seguro que deseas eliminar "${gasto.nombre}"?`,
      textoConfirmar: 'Eliminar',
      colorBoton: '#f43f5e',
      onConfirm: async () => {
        const prev = [...gastosPersonales];
        setGastosPersonales((list) => list.filter((g) => g.id !== gasto.id));
        mostrarAviso('info', 'Eliminando...');
        try {
          await sendSheetsAction('gastos_personales', 'delete', { id: gasto.id });
          mostrarAviso('ok', 'Eliminado');
        } catch (e) {
          setGastosPersonales(prev);
          mostrarAviso('error', 'Error al eliminar');
        }
      },
    });
  };

  const handleReiniciarMes = () => {
    setConfirmModal({
      abierto: true,
      titulo: 'Iniciar nuevo mes',
      mensaje:
        'Se marcarán todas tus obligaciones activas como pendientes para iniciar el nuevo mes.',
      textoConfirmar: 'Reiniciar mes',
      colorBoton: '#eab308',
      onConfirm: async () => {
        const activos = gastosPersonales.filter((g) => g.activo && g.pagado_este_mes);
        setGastosPersonales((list) =>
          list.map((g) => (g.activo ? { ...g, pagado_este_mes: false } : g))
        );
        mostrarAviso('info', 'Reiniciando mes en Sheets...');
        try {
          await Promise.all(
            activos.map((g) =>
              sendSheetsAction('gastos_personales', 'update', {
                id: g.id,
                pagado_este_mes: false,
              })
            )
          );
          mostrarAviso('ok', 'Nuevo mes listo');
        } catch (e) {
          mostrarAviso('error', 'Error parcial al reiniciar');
          cargarDatos();
        }
      },
    });
  };

  // --- ACCIONES SUSCRIPCIONES ---
  const handleTogglePagoSuscripcion = async (miembro) => {
    const prev = [...datos];
    const nuevoEstado = !miembro.pago.pagado;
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
      mostrarAviso('ok', nuevoEstado ? 'Aporte registrado' : 'Marcado pendiente');
    } catch (e) {
      setDatos(prev);
      mostrarAviso('error', 'Error al guardar en Sheets');
    }
  };

  const handleSaveMiembro = async (payload) => {
    setModalMiembro({ abierto: false, item: null, servicioId: '' });
    mostrarAviso('info', 'Guardando integrante...');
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
      mostrarAviso('ok', 'Integrante guardado');
    } catch (e) {
      mostrarAviso('error', 'Error al guardar integrante');
      cargarDatos();
    }
  };

  const handleEliminarMiembro = (miembro) => {
    setConfirmModal({
      abierto: true,
      titulo: 'Quitar integrante',
      mensaje: `¿Seguro que deseas eliminar a ${miembro.nombre} de esta suscripción?`,
      textoConfirmar: 'Eliminar',
      colorBoton: '#f43f5e',
      onConfirm: async () => {
        const prev = [...datos];
        setDatos((list) => list.filter((m) => m.id !== miembro.id));
        mostrarAviso('info', 'Eliminando...');
        try {
          await sendSheetsAction('miembros', 'delete', { id: miembro.id });
          mostrarAviso('ok', 'Integrante eliminado');
        } catch (e) {
          setDatos(prev);
          mostrarAviso('error', 'Error al eliminar');
        }
      },
    });
  };

  const handleSaveServicio = async (payload) => {
    setModalServicio({ abierto: false, item: null });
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
      mostrarAviso('error', 'Error al guardar servicio');
      cargarDatos();
    }
  };

  const handleRenovarCiclo = (servicio, miembrosServ) => {
    const nuevoAnio = new Date().getFullYear() + 1;
    setConfirmModal({
      abierto: true,
      titulo: `Renovar ciclo ${nuevoAnio}`,
      mensaje: `Se creará el periodo ${nuevoAnio} para los ${miembrosServ.length} cupos de ${servicio.nombre} manteniendo sus cuotas actuales, todos marcados como pendientes.`,
      textoConfirmar: `Crear ciclo ${nuevoAnio}`,
      colorBoton: '#10b981',
      onConfirm: async () => {
        mostrarAviso('info', `Creando ciclo ${nuevoAnio}...`);
        try {
          await Promise.all(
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
          await cargarDatos();
          mostrarAviso('ok', `Ciclo ${nuevoAnio} creado`);
        } catch (e) {
          mostrarAviso('error', 'Error al renovar ciclo');
        }
      },
    });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#09090b',
        backgroundImage:
          'radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.14), transparent 55%)',
        color: '#f4f4f5',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 480,
          margin: '0 auto',
          paddingTop: 'max(16px, env(safe-area-inset-top))',
          paddingBottom: 'calc(40px + env(safe-area-inset-bottom))',
          paddingLeft: 14,
          paddingRight: 14,
          boxSizing: 'border-box',
        }}
      >
        {/* Encabezado Ejecutivo Black Leg */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            paddingBottom: 14,
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: '#121216',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
                flexShrink: 0,
              }}
            >
              <BlackLegEmblem />
            </div>
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 18,
                  fontWeight: 800,
                  letterSpacing: 0.4,
                  color: '#f4f4f5',
                }}
              >
                BLACK LEG <span style={{ color: '#38bdf8' }}>·</span> FINANZAS
              </h1>
              <p style={{ margin: '2px 0 0', fontSize: 11, color: '#a1a1aa' }}>
                {cargando
                  ? 'Sincronizando con Google Sheets...'
                  : 'Mr. Prince · Gestión Personal'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={cargarDatos}
            disabled={cargando}
            aria-label="Sincronizar datos"
            style={{
              background: '#121216',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 12,
              minWidth: 44,
              minHeight: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8',
              cursor: 'pointer',
              opacity: cargando ? 0.6 : 1,
            }}
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {/* Banner de Alerta Automática (<= 5 días) */}
        {!cargando && alertas5Dias.length > 0 && (
          <div
            style={{
              background: 'rgba(234, 179, 8, 0.08)',
              border: '1px solid rgba(234, 179, 8, 0.35)',
              borderRadius: 14,
              padding: '10px 12px',
              marginBottom: 14,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                fontWeight: 700,
                color: '#facc15',
                marginBottom: 6,
              }}
            >
              <BellRing size={14} /> Próximos vencimientos (≤ 5 días)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {alertas5Dias.map((a) => (
                <div
                  key={a.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12,
                    color: '#e4e4e7',
                  }}
                >
                  <span>
                    {a.titulo} ·{' '}
                    <strong style={{ color: '#eab308', fontVariantNumeric: 'tabular-nums' }}>
                      {formatBerries(a.monto)}
                    </strong>
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: a.vencido ? '#f43f5e' : '#38bdf8',
                    }}
                  >
                    {a.etiqueta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notificación flotante de sincronización */}
        {estadoSync && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              borderRadius: 12,
              marginBottom: 14,
              fontSize: 13,
              fontWeight: 600,
              background:
                estadoSync.tipo === 'error'
                  ? '#2e0b14'
                  : estadoSync.tipo === 'ok'
                  ? '#064e3b'
                  : '#121216',
              color:
                estadoSync.tipo === 'error'
                  ? '#fecdd3'
                  : estadoSync.tipo === 'ok'
                  ? '#6ee7b7'
                  : '#38bdf8',
              border:
                estadoSync.tipo === 'error'
                  ? '1px solid #f43f5e'
                  : estadoSync.tipo === 'ok'
                  ? '1px solid #10b981'
                  : '1px solid rgba(56, 189, 248, 0.35)',
            }}
          >
            {estadoSync.tipo === 'error' ? (
              <AlertCircle size={16} />
            ) : (
              <CheckCircle2 size={16} />
            )}
            {estadoSync.texto}
          </div>
        )}

        {/* Navegación principal */}
        <div
          style={{
            display: 'flex',
            background: '#121216',
            padding: 4,
            borderRadius: 14,
            border: '1px solid rgba(255, 255, 255, 0.08)',
            marginBottom: 18,
            gap: 4,
          }}
        >
          {[
            { id: 'personales', label: 'Mis Gastos' },
            { id: 'lista', label: 'Suscripciones' },
            { id: 'calendario', label: 'Calendario' },
          ].map((tab) => {
            const activa = vistaActiva === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setVistaActiva(tab.id)}
                style={{
                  flex: 1,
                  minHeight: 42,
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: 'none',
                  background: activa ? '#2563eb' : 'transparent',
                  color: activa ? '#ffffff' : '#a1a1aa',
                  boxShadow: activa ? '0 4px 12px rgba(37, 99, 235, 0.3)' : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Vistas */}
        {vistaActiva === 'personales' && (
          <PersonalExpensesTab
            gastos={gastosPersonales}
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
            onNuevoServicio={() => setModalServicio({ abierto: true, item: null })}
            onEditarServicio={(item) => setModalServicio({ abierto: true, item })}
            onNuevoMiembro={(servicioId) =>
              setModalMiembro({ abierto: true, item: null, servicioId })
            }
            onEditarMiembro={(item) =>
              setModalMiembro({ abierto: true, item, servicioId: item.servicio_id })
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

        {/* Modales */}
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