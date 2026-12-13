import React, { useEffect, useRef } from 'react';
import { Bell, X } from 'lucide-react';
import { getApp } from './apps';
import { IA_NOMBRE, Notificacion, useNotificaciones } from './notificaciones';

const hace = (iso: string) => {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'ahora';
  const m = Math.round(s / 60);
  return m < 60 ? `hace ${m} min` : new Date(iso).toLocaleTimeString('es-CR', { hour: 'numeric', minute: '2-digit' });
};

const Icono: React.FC<{ app: string; size?: number }> = ({ app, size = 32 }) => {
  const a = getApp(app);
  if (!a) return null;
  const I = a.icon;
  return (
    <span className="nt-ico" style={{ background: a.color, width: size, height: size, borderRadius: size * 0.28 }}>
      <I size={size * 0.55} color="#fff" />
    </span>
  );
};

// Tarjeta de una notificación; se abre la app al tocarla.
export const Tarjeta: React.FC<{ n: Notificacion; variante: 'pc' | 'tel'; onCerrar?: () => void }> = ({ n, variante, onCerrar }) => {
  const { abrir, quitar } = useNotificaciones.getState();
  return (
    <div className={`nt-tarjeta nt-${variante}` + (n.leida ? '' : ' nt-nueva')}>
      <button className="nt-cuerpo" onClick={() => abrir(n)}>
        <Icono app={n.app} size={variante === 'pc' ? 30 : 34} />
        <span className="nt-textos">
          <span className="nt-cabeza">
            <b>{n.titulo}</b>
            <small>{hace(n.hora)}</small>
          </span>
          <span className="nt-texto">{n.texto}</span>
        </span>
      </button>
      <button className="nt-x" onClick={() => (onCerrar ? onCerrar() : quitar(n.id))} aria-label="Descartar notificación">
        <X size={14} />
      </button>
    </div>
  );
};

// Aviso flotante: abajo a la derecha en la computadora, arriba en el celular. Se va solo.
export const AvisoFlotante: React.FC<{ variante: 'pc' | 'tel' }> = ({ variante }) => {
  const aviso = useNotificaciones((s) => s.aviso);
  const items = useNotificaciones((s) => s.items);
  const ocultar = useNotificaciones((s) => s.ocultarAviso);
  const n = items.find((x) => x.id === aviso);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!n) return;
    window.clearTimeout(t.current);
    t.current = window.setTimeout(ocultar, 6500);
    return () => window.clearTimeout(t.current);
  }, [n, ocultar]);
  if (!n) return null;
  return (
    <div className={`nt-flotante nt-flotante-${variante}`} role="status" aria-live="polite" onMouseEnter={() => window.clearTimeout(t.current)} onMouseLeave={() => (t.current = window.setTimeout(ocultar, 3000))}>
      <Tarjeta n={n} variante={variante} onCerrar={ocultar} />
    </div>
  );
};

// Campana de la barra de tareas con el contador de no leídas.
export const Campana: React.FC = () => {
  const noLeidas = useNotificaciones((s) => s.items.filter((x) => !x.leida).length);
  const abierto = useNotificaciones((s) => s.centroAbierto);
  const setCentro = useNotificaciones((s) => s.setCentro);
  return (
    <button className="dk-tray-btn nt-campana" onClick={() => setCentro(!abierto)} aria-label={`Notificaciones${noLeidas ? `, ${noLeidas} nuevas` : ''}`} aria-expanded={abierto}>
      <Bell size={17} />
      {noLeidas > 0 && <span className="nt-badge">{noLeidas}</span>}
    </button>
  );
};

// Lista de notificaciones: centro de notificaciones (PC) o cortina (celular).
export const ListaNotificaciones: React.FC<{ variante: 'pc' | 'tel' }> = ({ variante }) => {
  const items = useNotificaciones((s) => s.items);
  const limpiar = useNotificaciones((s) => s.limpiar);
  return (
    <div className="nt-lista">
      <div className="nt-lista-cab">
        <b>Notificaciones</b>
        {items.length > 0 && <button className="nt-limpiar" onClick={limpiar}>Borrar todo</button>}
      </div>
      {items.length === 0 ? (
        <p className="nt-vacio">No hay notificaciones. Pregúntale algo a {IA_NOMBRE} o envía un diagnóstico desde Diagnóstico PC y mira lo que pasa.</p>
      ) : (
        items.map((n) => <Tarjeta key={n.id} n={n} variante={variante} />)
      )}
    </div>
  );
};

export const CentroPC: React.FC = () => {
  const abierto = useNotificaciones((s) => s.centroAbierto);
  if (!abierto) return null;
  return (
    <aside className="nt-centro" aria-label="Centro de notificaciones" onMouseDown={(e) => e.stopPropagation()}>
      <ListaNotificaciones variante="pc" />
    </aside>
  );
};
