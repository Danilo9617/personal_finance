import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { getSheetsData, sendSheetsAction } from './sheets';
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  Smartphone,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  X,
  Save,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Clock,
  Settings,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

function App() {
  const [datos, setDatos] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [gastosPersonales, setGastosPersonales] = useState([]);
  const [cargando, setCargando] = useState(true);

  // Vistas: 'personales', 'lista', 'calendario'
  const [vistaActiva, setVistaActiva] = useState('personales');

  // Estados Calendario
  const hoy = new Date();
  const [fechaCalendario, setFechaCalendario] = useState(
    new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  );
  const [diaSeleccionado, setDiaSeleccionado] = useState(hoy.getDate());

  // Modales
  const [modalMiembro, setModalMiembro] = useState(false);
  const [miembroEdicion, setMiembroEdicion] = useState(null);
  const [formNombre, setFormNombre] = useState('');
  const [formTelefono, setFormTelefono] = useState('');
  const [formServicioId, setFormServicioId] = useState('');
  const [formMontoAnual, setFormMontoAnual] = useState('');

  const [modalServicio, setModalServicio] = useState(false);
  const [servicioEdicion, setServicioEdicion] = useState(null);
  const [formFechaRenovacion, setFormFechaRenovacion] = useState('');
  const [formDiaCorteBanco, setFormDiaCorteBanco] = useState(10);

  const [modalGasto, setModalGasto] = useState(false);
  const [gastoEdicion, setGastoEdicion] = useState(null);
  const [gastoNombre, setGastoNombre] = useState('');
  const [gastoMonto, setGastoMonto] = useState('');
  const [gastoDia, setGastoDia] = useState(10);
  const [gastoActivo, setGastoActivo] = useState(true);
  const [gastoNotas, setGastoNotas] = useState('');

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const sheets = await getSheetsData();
      console.log("Datos recibidos de Google Sheets:", sheets);

      // Busca la pestaña sin importar si la nombraste con mayúsculas, minúsculas o espacios
      const keys = Object.keys(sheets);
      const getKey = (name) => keys.find(k => k.trim().toLowerCase() === name.toLowerCase()) || name;

      const servs = sheets[getKey('servicios')] || [];
      const miemb = sheets[getKey('miembros')] || [];
      const pags = sheets[getKey('pagos_anuales')] || [];
      const pers = sheets[getKey('gastos_personales')] || [];

      setServicios(servs);

      // Unir miembros con sus pagos asegurando comparación tipo texto
      const combinados = miemb.map((m) => {
        const idMiembro = String(m.id || '').trim();
        const pagosMiembro = pags.filter((p) => String(p.miembro_id || '').trim() === idMiembro);
        
        pagosMiembro.sort((a, b) => (Number(b.anio) || 0) - (Number(a.anio) || 0));
        const pagoAsociado = pagosMiembro[0] || null;

        // Leer si está pagado ya sea de la tabla pagos_anuales o directo de miembros
        const valorPagado = pagoAsociado ? pagoAsociado.pagado : m.pagado;
        const estaPagado = valorPagado === true || String(valorPagado).trim().toUpperCase() === 'TRUE';

        const montoCuota = pagoAsociado
          ? Number(pagoAsociado.monto || 0)
          : Number(m.monto_anual || m.monto || 0);

        return {
          ...m,
          // Normalizar servicio_id para que coincida siempre
          servicio_id: String(m.servicio_id || m.id_servicio || '').trim(),
          es_propietario: m.es_propietario === true || String(m.es_propietario).trim().toUpperCase() === 'TRUE',
          pago: {
            id: pagoAsociado?.id || m.id,
            monto: montoCuota,
            pagado: estaPagado,
          },
        };
      });

      setDatos(combinados);

      // Normalizar gastos personales
      const gastosNormalizados = pers
        .map((g) => ({
          ...g,
          monto: Number(g.monto || 0),
          dia_pago: Number(g.dia_pago || 1),
          activo: g.activo === true || String(g.activo).trim().toUpperCase() === 'TRUE',
          pagado_este_mes: g.pagado_este_mes === true || String(g.pagado_este_mes).trim().toUpperCase() === 'TRUE',
        }))
        .sort((a, b) => a.dia_pago - b.dia_pago);

      setGastosPersonales(gastosNormalizados);
    } catch (err) {
      console.error('Error cargando datos de Google Sheets:', err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const togglePagoSuscripcion = async (miembro) => {
    if (!miembro.pago) return;
    const nuevoEstado = !miembro.pago.pagado;

    setDatos((prev) =>
      prev.map((m) =>
        m.id === miembro.id
          ? { ...m, pago: { ...m.pago, pagado: nuevoEstado } }
          : m
      )
    );

    await sendSheetsAction('pagos_anuales', 'update', {
      id: miembro.pago.id,
      pagado: nuevoEstado,
    });
    await sendSheetsAction('miembros', 'update', {
      id: miembro.id,
      pagado: nuevoEstado,
    });
  };

  const togglePagoGastoPersonal = async (gasto) => {
    const nuevoEstado = !gasto.pagado_este_mes;
    setGastosPersonales((prev) =>
      prev.map((g) =>
        g.id === gasto.id ? { ...g, pagado_este_mes: nuevoEstado } : g
      )
    );
    await sendSheetsAction('gastos_personales', 'update', {
      id: gasto.id,
      pagado_este_mes: nuevoEstado,
    });
  };

  const toggleActivoGastoPersonal = async (gasto) => {
    const nuevoActivo = !gasto.activo;
    setGastosPersonales((prev) =>
      prev.map((g) => (g.id === gasto.id ? { ...g, activo: nuevoActivo } : g))
    );
    await sendSheetsAction('gastos_personales', 'update', {
      id: gasto.id,
      activo: nuevoActivo,
    });
  };

  const abrirModalGasto = (gasto = null) => {
    if (gasto) {
      setGastoEdicion(gasto);
      setGastoNombre(gasto.nombre);
      setGastoMonto(gasto.monto);
      setGastoDia(gasto.dia_pago);
      setGastoActivo(gasto.activo);
      setGastoNotas(gasto.notas || '');
    } else {
      setGastoEdicion(null);
      setGastoNombre('');
      setGastoMonto('');
      setGastoDia(10);
      setGastoActivo(true);
      setGastoNotas('');
    }
    setModalGasto(true);
  };

  const guardarGastoPersonal = async (e) => {
    e.preventDefault();
    if (!gastoNombre.trim() || !gastoMonto) return;

    if (gastoEdicion) {
      const payload = {
        id: gastoEdicion.id,
        nombre: gastoNombre.trim(),
        monto: Number(gastoMonto),
        dia_pago: Number(gastoDia),
        activo: gastoActivo,
        notas: gastoNotas.trim(),
      };
      setGastosPersonales((prev) =>
        prev.map((g) => (g.id === gastoEdicion.id ? { ...g, ...payload } : g))
      );
      setModalGasto(false);
      await sendSheetsAction('gastos_personales', 'update', payload);
    } else {
      const nuevoGasto = {
        id: 'gp_' + Date.now(),
        nombre: gastoNombre.trim(),
        monto: Number(gastoMonto),
        dia_pago: Number(gastoDia),
        activo: gastoActivo,
        pagado_este_mes: false,
        notas: gastoNotas.trim(),
      };
      setGastosPersonales((prev) => [...prev, nuevoGasto]);
      setModalGasto(false);
      await sendSheetsAction('gastos_personales', 'insert', nuevoGasto);
    }
  };

  const eliminarGastoPersonal = async (id) => {
    if (!window.confirm('¿Deseas eliminar este gasto?')) return;
    setGastosPersonales((prev) => prev.filter((g) => g.id !== id));
    await sendSheetsAction('gastos_personales', 'delete', { id });
  };

  const abrirModalMiembro = (miembro = null, idServicioDefecto = '') => {
    if (miembro) {
      setMiembroEdicion(miembro);
      setFormNombre(miembro.nombre);
      setFormTelefono(miembro.telefono || '');
      setFormServicioId(miembro.servicio_id);
      setFormMontoAnual(miembro.pago?.monto || '');
    } else {
      setMiembroEdicion(null);
      setFormNombre('');
      setFormTelefono('');
      const targetServicio = idServicioDefecto || servicios[0]?.id || '';
      setFormServicioId(targetServicio);
      const serv = servicios.find((s) => String(s.id) === String(targetServicio));
      setFormMontoAnual(
        String(serv?.nombre || '').toLowerCase().includes('spotify') ? 74400 : 159600
      );
    }
    setModalMiembro(true);
  };

  const guardarMiembro = async (e) => {
    e.preventDefault();
    if (!formNombre.trim() || !formServicioId) return;

    if (miembroEdicion) {
      const payload = {
        id: miembroEdicion.id,
        nombre: formNombre.trim(),
        telefono: formTelefono.trim(),
        monto_anual: Number(formMontoAnual),
      };
      setDatos((prev) =>
        prev.map((m) =>
          m.id === miembroEdicion.id
            ? {
                ...m,
                ...payload,
                pago: { ...m.pago, monto: Number(formMontoAnual) },
              }
            : m
        )
      );
      setModalMiembro(false);
      await sendSheetsAction('miembros', 'update', payload);
      await sendSheetsAction('pagos_anuales', 'update', {
        id: miembroEdicion.pago.id,
        monto: Number(formMontoAnual),
      });
    } else {
      const nuevoId = 'm_' + Date.now();
      const nuevoPagoId = 'p_' + Date.now();
      const nuevoMiembro = {
        id: nuevoId,
        nombre: formNombre.trim(),
        telefono: formTelefono.trim(),
        servicio_id: formServicioId,
        es_propietario: false,
        monto_anual: Number(formMontoAnual),
        pagado: false,
      };

      setDatos((prev) => [
        ...prev,
        {
          ...nuevoMiembro,
          pago: {
            id: nuevoPagoId,
            monto: Number(formMontoAnual),
            pagado: false,
          },
        },
      ]);
      setModalMiembro(false);

      await sendSheetsAction('miembros', 'insert', nuevoMiembro);
      await sendSheetsAction('pagos_anuales', 'insert', {
        id: nuevoPagoId,
        miembro_id: nuevoId,
        monto: Number(formMontoAnual),
        pagado: false,
        anio: 2026,
      });
    }
  };

  const eliminarMiembro = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar a esta persona?')) return;
    setDatos((prev) => prev.filter((m) => m.id !== id));
    await sendSheetsAction('miembros', 'delete', { id });
  };

  const abrirModalServicio = (serv) => {
    setServicioEdicion(serv);
    setFormFechaRenovacion(serv.fecha_renovacion_anual || '');
    setFormDiaCorteBanco(serv.dia_corte_banco || 10);
    setModalServicio(true);
  };

  const guardarServicio = async (e) => {
    e.preventDefault();
    if (!servicioEdicion) return;

    const payload = {
      id: servicioEdicion.id,
      dia_corte_banco: Number(formDiaCorteBanco),
      fecha_renovacion_anual: formFechaRenovacion,
    };

    setServicios((prev) =>
      prev.map((s) => (s.id === servicioEdicion.id ? { ...s, ...payload } : s))
    );
    setModalServicio(false);
    await sendSheetsAction('servicios', 'update', payload);
  };

  const calcularCuentaRegresiva = (servicio) => {
    const esSpotify = String(servicio.nombre || '').toLowerCase().includes('spotify');
    const valorFecha = servicio.fecha_renovacion_anual || (esSpotify ? '2027-03-15' : '2027-09-24');

    let fechaObjetivo;

    if (valorFecha instanceof Date) {
      fechaObjetivo = new Date(valorFecha.getFullYear(), valorFecha.getMonth(), valorFecha.getDate());
    } else {
      // Extrae solo la parte YYYY-MM-DD si viene con formato ISO o texto largo
      const strLimpio = String(valorFecha).substring(0, 10);
      const partes = strLimpio.split('-');

      if (partes.length === 3 && !isNaN(partes[0]) && !isNaN(partes[1]) && !isNaN(partes[2])) {
        fechaObjetivo = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
      } else {
        fechaObjetivo = new Date(valorFecha);
      }
    }

    // Calcular días restantes a medianoche para evitar desfases de horas
    const hoyLimpio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const dias = Math.ceil((fechaObjetivo - hoyLimpio) / (1000 * 60 * 60 * 24));

    const fechaFormateada = isNaN(fechaObjetivo.getTime())
      ? String(valorFecha)
      : fechaObjetivo.toLocaleDateString('es-CO', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });

    return {
      fechaFormateada: fechaFormateada,
      diasRestantes: isNaN(dias) ? '--' : dias,
    };
  };

  // Cálculos totales
  const totalAnualRequerido = datos.reduce(
    (acc, curr) => acc + (curr.pago ? Number(curr.pago.monto) : 0),
    0
  );
  const totalAportadoEnCaja = datos
    .filter((m) => m.pago?.pagado)
    .reduce((acc, curr) => acc + (curr.pago ? Number(curr.pago.monto) : 0), 0);
  const saldoPendienteTotal = totalAnualRequerido - totalAportadoEnCaja;

  const totalGastosActivosMes = gastosPersonales
    .filter((g) => g.activo)
    .reduce((acc, curr) => acc + Number(curr.monto), 0);
  const totalGastosPagadosMes = gastosPersonales
    .filter((g) => g.activo && g.pagado_este_mes)
    .reduce((acc, curr) => acc + Number(curr.monto), 0);
  const totalGastosPendientesMes =
    totalGastosActivosMes - totalGastosPagadosMes;

  // Calendario
  const anioCal = fechaCalendario.getFullYear();
  const mesCal = fechaCalendario.getMonth();
  const nombresMeses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];
  const primerDiaSemana = new Date(anioCal, mesCal, 1).getDay();
  const diasEnMes = new Date(anioCal, mesCal + 1, 0).getDate();

  const cambiarMes = (direccion) => {
    setFechaCalendario(new Date(anioCal, mesCal + direccion, 1));
    setDiaSeleccionado(1);
  };

  const eventosDelDia = [];
  servicios.forEach((s) => {
    if (Number(s.dia_corte_banco) === diaSeleccionado) {
      eventosDelDia.push({
        tipo: 'banco',
        titulo: `Débito mensual: ${s.nombre}`,
        detalle: `$${Number(s.costo_mensual).toLocaleString('es-CO')} debitado por el banco`,
        color: String(s.nombre).toLowerCase().includes('spotify') ? '#10b981' : '#ef4444',
      });
    }
  });

  gastosPersonales.forEach((g) => {
    if (g.activo && Number(g.dia_pago) === diaSeleccionado) {
      eventosDelDia.push({
        tipo: 'personal',
        titulo: `Pago personal: ${g.nombre}`,
        detalle: `$${Number(g.monto).toLocaleString('es-CO')} • ${
          g.pagado_este_mes ? 'Ya pagado este mes' : 'Pendiente de pago'
        }`,
        color: g.pagado_este_mes ? '#10b981' : '#f59e0b',
      });
    }
  });

  return (
    <div
      style={{
        maxWidth: 460,
        margin: '0 auto',
        padding: '16px 14px 80px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#f8fafc',
        background: '#090d16',
        minHeight: '100vh',
      }}
    >
      {/* Encabezado */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>
            Control Financiero
          </h1>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#94a3b8' }}>
            Respaldado en Google Sheets
          </p>
        </div>
        <button
          onClick={cargarDatos}
          style={{
            background: '#1e293b',
            border: '1px solid #334155',
            borderRadius: 8,
            padding: 8,
            color: '#38bdf8',
            cursor: 'pointer',
          }}
          title="Recargar desde Sheets"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Selector de pestañas */}
      <div
        style={{
          display: 'flex',
          background: '#0f172a',
          padding: 4,
          borderRadius: 12,
          border: '1px solid #1e293b',
          marginBottom: 16,
        }}
      >
        <button
          onClick={() => setVistaActiva('personales')}
          style={{
            flex: 1,
            padding: '8px 6px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            border: 'none',
            background: vistaActiva === 'personales' ? '#1e293b' : 'transparent',
            color: vistaActiva === 'personales' ? '#38bdf8' : '#64748b',
          }}
        >
          Mis Gastos
        </button>
        <button
          onClick={() => setVistaActiva('lista')}
          style={{
            flex: 1,
            padding: '8px 6px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            border: 'none',
            background: vistaActiva === 'lista' ? '#1e293b' : 'transparent',
            color: vistaActiva === 'lista' ? '#38bdf8' : '#64748b',
          }}
        >
          Suscripciones
        </button>
        <button
          onClick={() => setVistaActiva('calendario')}
          style={{
            flex: 1,
            padding: '8px 6px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            border: 'none',
            background: vistaActiva === 'calendario' ? '#1e293b' : 'transparent',
            color: vistaActiva === 'calendario' ? '#38bdf8' : '#64748b',
          }}
        >
          Calendario
        </button>
      </div>

      {/* VISTA 1: GASTOS PERSONALES */}
      {vistaActiva === 'personales' && (
        <>
          <div
            style={{
              background: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: 14,
              padding: 14,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  color: '#94a3b8',
                  letterSpacing: 0.5,
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <ShieldCheck size={14} color="#38bdf8" /> Compromisos Obligatorios
              </span>
              <button
                onClick={() => abrirModalGasto()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  background: '#1e293b',
                  border: '1px solid #334155',
                  color: '#38bdf8',
                  padding: '4px 8px',
                  borderRadius: 8,
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Plus size={13} /> Nuevo Gasto
              </button>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
              }}
            >
              <div
                style={{
                  background: '#090d16',
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid #1e293b',
                }}
              >
                <span style={{ fontSize: 10, color: '#64748b', display: 'block' }}>
                  Total Activo / Mes
                </span>
                <span style={{ fontSize: 16, fontWeight: 700, color: '#f8fafc' }}>
                  ${totalGastosActivosMes.toLocaleString('es-CO')}
                </span>
              </div>
              <div
                style={{
                  background: '#090d16',
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid #1e293b',
                }}
              >
                <span style={{ fontSize: 10, color: '#64748b', display: 'block' }}>
                  Falta por Pagar
                </span>
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: totalGastosPendientesMes > 0 ? '#f59e0b' : '#10b981',
                  }}
                >
                  ${totalGastosPendientesMes.toLocaleString('es-CO')}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {gastosPersonales.map((g) => (
              <div
                key={g.id}
                style={{
                  background: !g.activo
                    ? '#090d16'
                    : g.pagado_este_mes
                    ? '#0f172a'
                    : '#1e140a',
                  border: !g.activo
                    ? '1px dashed #334155'
                    : g.pagado_este_mes
                    ? '1px solid #1e293b'
                    : '1px solid #78350f',
                  borderRadius: 12,
                  padding: '12px 14px',
                  opacity: g.activo ? 1 : 0.65,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#fff' }}>
                        {g.nombre}
                      </h3>
                      {!g.activo && (
                        <span
                          style={{
                            fontSize: 9,
                            background: '#1e293b',
                            color: '#94a3b8',
                            padding: '1px 5px',
                            borderRadius: 4,
                          }}
                        >
                          Pausado
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: 12,
                        color: '#94a3b8',
                        display: 'block',
                        marginTop: 2,
                      }}
                    >
                      ${Number(g.monto).toLocaleString('es-CO')} • Día límite:{' '}
                      <strong>{g.dia_pago} de cada mes</strong>
                    </span>
                    {g.notas && (
                      <span
                        style={{
                          fontSize: 10,
                          color: '#64748b',
                          display: 'block',
                          marginTop: 3,
                        }}
                      >
                        {g.notas}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      onClick={() => toggleActivoGastoPersonal(g)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: g.activo ? '#10b981' : '#64748b',
                        cursor: 'pointer',
                        padding: 4,
                      }}
                      title={g.activo ? 'Desactivar gasto' : 'Activar gasto'}
                    >
                      {g.activo ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                    </button>
                    <button
                      onClick={() => abrirModalGasto(g)}
                      style={{
                        background: '#1e293b',
                        border: 'none',
                        color: '#94a3b8',
                        borderRadius: 6,
                        padding: 6,
                        cursor: 'pointer',
                      }}
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => eliminarGastoPersonal(g.id)}
                      style={{
                        background: '#1e293b',
                        border: 'none',
                        color: '#ef4444',
                        borderRadius: 6,
                        padding: 6,
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                    {g.activo && (
                      <button
                        onClick={() => togglePagoGastoPersonal(g)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '6px 10px',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: 'pointer',
                          background: g.pagado_este_mes ? '#064e3b' : '#f59e0b',
                          color: g.pagado_este_mes ? '#6ee7b7' : '#090d16',
                          border: 'none',
                        }}
                      >
                        {g.pagado_este_mes ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <XCircle size={13} />
                        )}
                        {g.pagado_este_mes ? 'Pagado' : 'Por pagar'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* VISTA 2: SUSCRIPCIONES */}
      {vistaActiva === 'lista' && (
        <>
          <div
            style={{
              background: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: 14,
              padding: 14,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                textTransform: 'uppercase',
                color: '#94a3b8',
                letterSpacing: 0.5,
                marginBottom: 10,
                fontWeight: 600,
              }}
            >
              <DollarSign size={14} color="#10b981" /> Fondo anual global (ambas cuentas)
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
              }}
            >
              <div
                style={{
                  background: '#090d16',
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid #1e293b',
                }}
              >
                <span style={{ fontSize: 10, color: '#64748b', display: 'block' }}>
                  Ya recaudado
                </span>
                <span style={{ fontSize: 16, fontWeight: 700, color: '#10b981' }}>
                  ${totalAportadoEnCaja.toLocaleString('es-CO')}
                </span>
              </div>
              <div
                style={{
                  background: '#090d16',
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid #1e293b',
                }}
              >
                <span style={{ fontSize: 10, color: '#64748b', display: 'block' }}>
                  Pendiente por aportar
                </span>
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: saldoPendienteTotal > 0 ? '#f59e0b' : '#64748b',
                  }}
                >
                  ${saldoPendienteTotal.toLocaleString('es-CO')}
                </span>
              </div>
            </div>
          </div>

          {servicios.map((servicio) => {
            const miembrosServ = datos.filter(
              (m) => String(m.servicio_id).trim() === String(servicio.id).trim()
            );
            const esSpotify = String(servicio.nombre || '').toLowerCase().includes('spotify');
            const { fechaFormateada, diasRestantes } = calcularCuentaRegresiva(servicio);

            return (
              <div
                key={servicio.id}
                style={{
                  marginBottom: 26,
                  background: '#0b1120',
                  border: '1px solid #1e293b',
                  borderRadius: 16,
                  padding: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        background: esSpotify ? '#10b981' : '#ef4444',
                      }}
                    ></div>
                    <div>
                      <h2
                        style={{
                          margin: 0,
                          fontSize: 17,
                          fontWeight: 700,
                          color: '#fff',
                        }}
                      >
                        {servicio.nombre}
                      </h2>
                      <span style={{ fontSize: 11, color: '#64748b' }}>
                        {miembrosServ.length} integrantes • Débito banco: día{' '}
                        {servicio.dia_corte_banco}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      onClick={() => abrirModalServicio(servicio)}
                      style={{
                        background: '#1e293b',
                        border: '1px solid #334155',
                        color: '#94a3b8',
                        padding: '6px',
                        borderRadius: 8,
                        cursor: 'pointer',
                      }}
                    >
                      <Settings size={14} />
                    </button>
                    <button
                      onClick={() => abrirModalMiembro(null, servicio.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        background: '#1e293b',
                        border: '1px solid #334155',
                        color: '#38bdf8',
                        padding: '5px 8px',
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <Plus size={13} /> Añadir
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    background: '#0f172a',
                    border: '1px solid #1e293b',
                    borderRadius: 10,
                    padding: '8px 12px',
                    marginBottom: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Clock size={15} color="#38bdf8" />
                    <span style={{ fontSize: 12, color: '#cbd5e1' }}>
                      Próximo cobro anual:{' '}
                      <strong style={{ color: '#fff' }}>{fechaFormateada}</strong>
                    </span>
                  </div>
                  <span
                    style={{ fontSize: 11, fontWeight: 700, color: '#10b981' }}
                  >
                    Faltan {diasRestantes} días
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {miembrosServ.map((m) => {
                    const pagado = m.pago?.pagado;
                    const cuota = m.pago ? Number(m.pago.monto) : 0;

                    return (
                      <div
                        key={m.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '10px 12px',
                          borderRadius: 10,
                          background: pagado ? '#090d16' : '#23180c',
                          border: pagado
                            ? '1px solid #1e293b'
                            : '1px solid #78350f',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span
                              style={{
                                fontSize: 14,
                                fontWeight: 600,
                                color: '#f8fafc',
                              }}
                            >
                              {m.nombre}
                            </span>
                            {m.es_propietario && (
                              <span
                                style={{
                                  fontSize: 9,
                                  background: '#3b82f6',
                                  padding: '1px 5px',
                                  borderRadius: 4,
                                  color: '#fff',
                                  fontWeight: 600,
                                }}
                              >
                                Tú
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: 11, color: '#94a3b8' }}>
                            Cuota anual:{' '}
                            <strong style={{ color: '#cbd5e1' }}>
                              ${cuota.toLocaleString('es-CO')}
                            </strong>
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {!m.es_propietario && !pagado && m.telefono && (
                            <a
                              href={`https://wa.me/57${String(m.telefono).replace(
                                /\D/g,
                                ''
                              )}?text=Hola%20${encodeURIComponent(
                                m.nombre
                              )},%20te%20recuerdo%20la%20cuota%20anual%20de%20${encodeURIComponent(
                                servicio.nombre
                              )}%20por%20$${cuota.toLocaleString('es-CO')}.`}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                padding: 6,
                                background: '#1e293b',
                                borderRadius: 6,
                                display: 'flex',
                                color: '#10b981',
                                textDecoration: 'none',
                              }}
                            >
                              <Smartphone size={14} />
                            </a>
                          )}
                          <button
                            onClick={() => abrirModalMiembro(m)}
                            style={{
                              padding: 6,
                              background: '#1e293b',
                              border: 'none',
                              borderRadius: 6,
                              color: '#94a3b8',
                              cursor: 'pointer',
                            }}
                          >
                            <Edit2 size={13} />
                          </button>
                          {!m.es_propietario && (
                            <button
                              onClick={() => eliminarMiembro(m.id)}
                              style={{
                                padding: 6,
                                background: '#1e293b',
                                border: 'none',
                                borderRadius: 6,
                                color: '#ef4444',
                                cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                          <button
                            onClick={() => togglePagoSuscripcion(m)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '6px 10px',
                              borderRadius: 6,
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: 'pointer',
                              background: pagado ? '#064e3b' : '#f59e0b',
                              color: pagado ? '#6ee7b7' : '#090d16',
                              border: 'none',
                            }}
                          >
                            {pagado ? (
                              <CheckCircle2 size={13} />
                            ) : (
                              <XCircle size={13} />
                            )}
                            {pagado
                              ? 'Al día'
                              : m.es_propietario
                              ? 'Apartar'
                              : 'Cobrar'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* VISTA 3: CALENDARIO */}
      {vistaActiva === 'calendario' && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#0f172a',
              padding: '12px 16px',
              borderRadius: 14,
              border: '1px solid #1e293b',
              marginBottom: 16,
            }}
          >
            <button
              onClick={() => cambiarMes(-1)}
              style={{
                background: '#1e293b',
                border: 'none',
                color: '#f8fafc',
                padding: 6,
                borderRadius: 8,
                cursor: 'pointer',
              }}
            >
              <ChevronLeft size={16} />
            </button>
            <span style={{ fontSize: 15, fontWeight: 700 }}>
              {nombresMeses[mesCal]} {anioCal}
            </span>
            <button
              onClick={() => cambiarMes(1)}
              style={{
                background: '#1e293b',
                border: 'none',
                color: '#f8fafc',
                padding: 6,
                borderRadius: 8,
                cursor: 'pointer',
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div
            style={{
              background: '#0f172a',
              borderRadius: 14,
              border: '1px solid #1e293b',
              padding: 12,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                textAlign: 'center',
                fontSize: 11,
                color: '#64748b',
                fontWeight: 600,
                marginBottom: 8,
              }}
            >
              <span>Do</span>
              <span>Lu</span>
              <span>Ma</span>
              <span>Mi</span>
              <span>Ju</span>
              <span>Vi</span>
              <span>Sá</span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: 4,
              }}
            >
              {Array.from({ length: primerDiaSemana }).map((_, i) => (
                <div key={`vacio-${i}`} style={{ height: 42 }}></div>
              ))}

              {Array.from({ length: diasEnMes }).map((_, i) => {
                const dia = i + 1;
                const esSeleccionado = dia === diaSeleccionado;

                const tieneBanco = servicios.some(
                  (s) => Number(s.dia_corte_banco) === dia
                );
                const tienePersonal = gastosPersonales.some(
                  (g) => g.activo && Number(g.dia_pago) === dia
                );

                return (
                  <button
                    key={dia}
                    onClick={() => setDiaSeleccionado(dia)}
                    style={{
                      height: 42,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 8,
                      border: esSeleccionado
                        ? '1px solid #38bdf8'
                        : '1px solid transparent',
                      background: esSeleccionado ? '#1e293b' : 'transparent',
                      color: '#f8fafc',
                      fontSize: 12,
                      fontWeight: esSeleccionado ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    <span>{dia}</span>
                    <div style={{ display: 'flex', gap: 2, marginTop: 2 }}>
                      {tienePersonal && (
                        <span
                          style={{
                            width: 4,
                            height: 4,
                            borderRadius: '50%',
                            background: '#38bdf8',
                          }}
                        ></span>
                      )}
                      {tieneBanco && (
                        <span
                          style={{
                            width: 4,
                            height: 4,
                            borderRadius: '50%',
                            background: '#ef4444',
                          }}
                        ></span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              background: '#0f172a',
              borderRadius: 14,
              border: '1px solid #1e293b',
              padding: 14,
            }}
          >
            <h4 style={{ margin: '0 0 10px', fontSize: 13, color: '#94a3b8' }}>
              Compromisos para el {diaSeleccionado} de {nombresMeses[mesCal]}:
            </h4>
            {eventosDelDia.length === 0 ? (
              <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>
                Sin pagos ni cobros para este día.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {eventosDelDia.map((ev, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      padding: 10,
                      background: '#090d16',
                      borderRadius: 8,
                      borderLeft: `3px solid ${ev.color}`,
                    }}
                  >
                    <CreditCard size={16} color={ev.color} />
                    <div>
                      <strong
                        style={{
                          fontSize: 13,
                          display: 'block',
                          color: '#f8fafc',
                        }}
                      >
                        {ev.titulo}
                      </strong>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>
                        {ev.detalle}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL GASTO PERSONAL */}
      {modalGasto && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 50,
          }}
        >
          <div
            style={{
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: 16,
              padding: 20,
              width: '100%',
              maxWidth: 360,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                {gastoEdicion ? 'Editar Gasto Personal' : 'Nuevo Gasto Personal'}
              </h3>
              <button
                onClick={() => setModalGasto(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={guardarGastoPersonal}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Nombre del gasto
                </label>
                <input
                  type="text"
                  value={gastoNombre}
                  onChange={(e) => setGastoNombre(e.target.value)}
                  placeholder="Ej. Salud y Pensión"
                  required
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Monto mensual (COP)
                </label>
                <input
                  type="number"
                  value={gastoMonto}
                  onChange={(e) => setGastoMonto(e.target.value)}
                  placeholder="Ej. 500000"
                  required
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Día límite de pago al mes (1 al 31)
                </label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={gastoDia}
                  onChange={(e) => setGastoDia(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Notas
                </label>
                <input
                  type="text"
                  value={gastoNotas}
                  onChange={(e) => setGastoNotas(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox"
                  id="chkGasto"
                  checked={gastoActivo}
                  onChange={(e) => setGastoActivo(e.target.checked)}
                />
                <label htmlFor="chkGasto" style={{ fontSize: 12, color: '#cbd5e1' }}>
                  Gasto activo actualmente
                </label>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  onClick={() => setModalGasto(false)}
                  style={{
                    flex: 1,
                    padding: 10,
                    background: '#1e293b',
                    border: 'none',
                    borderRadius: 8,
                    color: '#94a3b8',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: 10,
                    background: '#10b981',
                    border: 'none',
                    borderRadius: 8,
                    color: '#090d16',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  <Save size={15} /> Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MIEMBRO */}
      {modalMiembro && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 50,
          }}
        >
          <div
            style={{
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: 16,
              padding: 20,
              width: '100%',
              maxWidth: 360,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                {miembroEdicion ? 'Editar integrante' : 'Nuevo integrante'}
              </h3>
              <button
                onClick={() => setModalMiembro(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={guardarMiembro}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Nombre
                </label>
                <input
                  type="text"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Teléfono
                </label>
                <input
                  type="tel"
                  value={formTelefono}
                  onChange={(e) => setFormTelefono(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Cuota anual (COP)
                </label>
                <input
                  type="number"
                  value={formMontoAnual}
                  onChange={(e) => setFormMontoAnual(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  onClick={() => setModalMiembro(false)}
                  style={{
                    flex: 1,
                    padding: 10,
                    background: '#1e293b',
                    border: 'none',
                    borderRadius: 8,
                    color: '#94a3b8',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: 10,
                    background: '#10b981',
                    border: 'none',
                    borderRadius: 8,
                    color: '#090d16',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Save size={15} /> Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL SERVICIO */}
      {modalServicio && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 50,
          }}
        >
          <div
            style={{
              background: '#0f172a',
              border: '1px solid #334155',
              borderRadius: 16,
              padding: 20,
              width: '100%',
              maxWidth: 360,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                Ajustar: {servicioEdicion?.nombre}
              </h3>
              <button
                onClick={() => setModalServicio(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={guardarServicio}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Fecha renovación anual
                </label>
                <input
                  type="date"
                  value={formFechaRenovacion}
                  onChange={(e) => setFormFechaRenovacion(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    fontSize: 12,
                    color: '#94a3b8',
                    display: 'block',
                    marginBottom: 4,
                  }}
                >
                  Día débito mensual banco
                </label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  value={formDiaCorteBanco}
                  onChange={(e) => setFormDiaCorteBanco(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#090d16',
                    border: '1px solid #334155',
                    color: '#fff',
                    fontSize: 13,
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  onClick={() => setModalServicio(false)}
                  style={{
                    flex: 1,
                    padding: 10,
                    background: '#1e293b',
                    border: 'none',
                    borderRadius: 8,
                    color: '#94a3b8',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: 10,
                    background: '#10b981',
                    border: 'none',
                    borderRadius: 8,
                    color: '#090d16',
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Save size={15} /> Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);