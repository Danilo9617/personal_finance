import React, { useState, useEffect } from 'react';
import { X, Save, AlertTriangle } from 'lucide-react';

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(2, 6, 23, 0.82)',
  backdropFilter: 'blur(4px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 16,
  zIndex: 50,
};

const cardStyle = {
  background: '#0f172a',
  border: '1px solid #334155',
  borderRadius: 18,
  padding: 20,
  width: '100%',
  maxWidth: 380,
  boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
};

const inputStyle = {
  width: '100%',
  minHeight: 42,
  padding: '10px 12px',
  borderRadius: 10,
  background: '#090d16',
  border: '1px solid #334155',
  color: '#f8fafc',
  fontSize: 14,
  boxSizing: 'border-box',
  outline: 'none',
};

const labelStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: '#94a3b8',
  display: 'block',
  marginBottom: 6,
};

export function GastoModal({ abierto, gastoEdicion, onClose, onSave }) {
  const [nombre, setNombre] = useState('');
  const [monto, setMonto] = useState('');
  const [dia, setDia] = useState(10);
  const [activo, setActivo] = useState(true);
  const [notas, setNotas] = useState('');

  useEffect(() => {
    if (gastoEdicion) {
      setNombre(gastoEdicion.nombre || '');
      setMonto(gastoEdicion.monto || '');
      setDia(gastoEdicion.dia_pago || 10);
      setActivo(gastoEdicion.activo !== false);
      setNotas(gastoEdicion.notas || '');
    } else {
      setNombre('');
      setMonto('');
      setDia(10);
      setActivo(true);
      setNotas('');
    }
  }, [gastoEdicion, abierto]);

  if (!abierto) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !monto) return;
    onSave({
      id: gastoEdicion?.id,
      nombre: nombre.trim(),
      monto: Number(monto),
      dia_pago: Number(dia),
      activo,
      notas: notas.trim(),
    });
  };

  return (
    <div style={overlayStyle}>
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
            {gastoEdicion ? 'Editar Obligación' : 'Nueva Obligación Mensual'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              minWidth: 40,
              minHeight: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div>
            <label style={labelStyle}>
              Concepto (ICETEX, Davivienda, PILA, Celular...)
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Cuota ICETEX"
              required
              style={inputStyle}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.3fr 1fr',
              gap: 10,
            }}
          >
            <div>
              <label style={labelStyle}>Valor mensual (COP)</label>
              <input
                type="number"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="Ej. 350000"
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Día límite (1-31)</label>
              <input
                type="number"
                min="1"
                max="31"
                value={dia}
                onChange={(e) => setDia(e.target.value)}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Nota o referencia (opcional)</label>
            <input
              type="text"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej. Débito automático / PSE"
              style={inputStyle}
            />
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 13,
              color: '#cbd5e1',
              cursor: 'pointer',
              minHeight: 36,
            }}
          >
            <input
              type="checkbox"
              checked={activo}
              onChange={(e) => setActivo(e.target.checked)}
              style={{ width: 18, height: 18 }}
            />
            Activo en el presupuesto de este mes
          </label>

          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                minHeight: 44,
                background: '#1e293b',
                border: 'none',
                borderRadius: 10,
                color: '#cbd5e1',
                fontSize: 14,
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
                minHeight: 44,
                background: '#10b981',
                border: 'none',
                borderRadius: 10,
                color: '#090d16',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Save size={16} /> Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function MiembroModal({
  abierto,
  miembroEdicion,
  servicioIdDefecto,
  onClose,
  onSave,
}) {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [montoAnual, setMontoAnual] = useState('');
  const [esPropietario, setEsPropietario] = useState(false);

  useEffect(() => {
    if (miembroEdicion) {
      setNombre(miembroEdicion.nombre || '');
      setTelefono(miembroEdicion.telefono || '');
      setMontoAnual(miembroEdicion.pago?.monto ?? '');
      setEsPropietario(Boolean(miembroEdicion.es_propietario));
    } else {
      setNombre('');
      setTelefono('');
      setMontoAnual('');
      setEsPropietario(false);
    }
  }, [miembroEdicion, abierto]);

  if (!abierto) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nombre.trim() || montoAnual === '') return;
    onSave({
      id: miembroEdicion?.id,
      pagoId: miembroEdicion?.pago?.id,
      servicio_id: miembroEdicion?.servicio_id || servicioIdDefecto,
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      monto_anual: Number(montoAnual),
      es_propietario: esPropietario,
    });
  };

  return (
    <div style={overlayStyle}>
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
            {miembroEdicion ? 'Editar Integrante' : 'Nuevo Integrante'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              minWidth: 40,
              minHeight: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div>
            <label style={labelStyle}>Nombre</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Mamá / Hermana"
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Cuota anual asignada (COP)</label>
            <input
              type="number"
              value={montoAnual}
              onChange={(e) => setMontoAnual(e.target.value)}
              placeholder="Ej. 159200"
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>WhatsApp (10 dígitos, opcional)</label>
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej. 3001234567"
              style={inputStyle}
            />
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 13,
              color: '#cbd5e1',
              cursor: 'pointer',
              minHeight: 36,
            }}
          >
            <input
              type="checkbox"
              checked={esPropietario}
              onChange={(e) => setEsPropietario(e.target.checked)}
              style={{ width: 18, height: 18 }}
            />
            Es mi propio cupo (Administrador)
          </label>

          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                minHeight: 44,
                background: '#1e293b',
                border: 'none',
                borderRadius: 10,
                color: '#cbd5e1',
                fontSize: 14,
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
                minHeight: 44,
                background: '#10b981',
                border: 'none',
                borderRadius: 10,
                color: '#090d16',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Save size={16} /> Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ServicioModal({ abierto, servicioEdicion, onClose, onSave }) {
  const [nombre, setNombre] = useState('');
  const [costoMensual, setCostoMensual] = useState('');
  const [diaCorte, setDiaCorte] = useState(10);
  const [fechaRenovacion, setFechaRenovacion] = useState('');

  useEffect(() => {
    if (servicioEdicion) {
      setNombre(servicioEdicion.nombre || '');
      setCostoMensual(servicioEdicion.costo_mensual || '');
      setDiaCorte(servicioEdicion.dia_corte_banco || 10);
      const fechaStr = servicioEdicion.fecha_renovacion_anual
        ? String(servicioEdicion.fecha_renovacion_anual).substring(0, 10)
        : '';
      setFechaRenovacion(fechaStr);
    } else {
      setNombre('');
      setCostoMensual('');
      setDiaCorte(10);
      setFechaRenovacion('');
    }
  }, [servicioEdicion, abierto]);

  if (!abierto) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !fechaRenovacion) return;
    onSave({
      id: servicioEdicion?.id,
      nombre: nombre.trim(),
      costo_mensual: Number(costoMensual || 0),
      dia_corte_banco: Number(diaCorte),
      fecha_renovacion_anual: fechaRenovacion,
    });
  };

  return (
    <div style={overlayStyle}>
      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
            {servicioEdicion
              ? `Configurar ${servicioEdicion.nombre}`
              : 'Nueva Suscripción Compartida'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              minWidth: 40,
              minHeight: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        >
          <div>
            <label style={labelStyle}>Nombre del servicio</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Netflix, Spotify, Prime Video"
              required
              style={inputStyle}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.3fr 1fr',
              gap: 10,
            }}
          >
            <div>
              <label style={labelStyle}>Débito mensual banco (COP)</label>
              <input
                type="number"
                value={costoMensual}
                onChange={(e) => setCostoMensual(e.target.value)}
                placeholder="Ej. 44800"
                required
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Día cobro banco</label>
              <input
                type="number"
                min="1"
                max="31"
                value={diaCorte}
                onChange={(e) => setDiaCorte(e.target.value)}
                required
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Próxima fecha de corte anual</label>
            <input
              type="date"
              value={fechaRenovacion}
              onChange={(e) => setFechaRenovacion(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                minHeight: 44,
                background: '#1e293b',
                border: 'none',
                borderRadius: 10,
                color: '#cbd5e1',
                fontSize: 14,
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
                minHeight: 44,
                background: '#10b981',
                border: 'none',
                borderRadius: 10,
                color: '#090d16',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Save size={16} /> Guardar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ConfirmModal({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  colorBoton = '#ef4444',
  onClose,
  onConfirm,
}) {
  if (!abierto) return null;

  return (
    <div style={overlayStyle}>
      <div style={{ ...cardStyle, maxWidth: 340 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 10,
          }}
        >
          <AlertTriangle size={20} color={colorBoton} />
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{titulo}</h3>
        </div>
        <p
          style={{
            margin: '0 0 18px',
            fontSize: 13,
            color: '#cbd5e1',
            lineHeight: 1.5,
          }}
        >
          {mensaje}
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              minHeight: 44,
              background: '#1e293b',
              border: 'none',
              borderRadius: 10,
              color: '#cbd5e1',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            style={{
              flex: 1,
              minHeight: 44,
              background: colorBoton,
              border: 'none',
              borderRadius: 10,
              color: colorBoton === '#ef4444' ? '#fff' : '#090d16',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
