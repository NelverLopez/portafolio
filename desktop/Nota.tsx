import React, { useState } from 'react';
import { Sparkles, StickyNote, X } from 'lucide-react';
import { IA_NOMBRE } from './notificaciones';
import { useDesktop } from './store';

// Nota que brilla en el escritorio (o en la barra del celular). Al tocarla explica el estado del sitio.

const Contenido: React.FC<{ onCerrar: () => void }> = ({ onCerrar }) => {
  const abrir = (id: string) => {
    onCerrar();
    useDesktop.getState().openApp(id);
  };
  return (
    <div className="nb-card" role="dialog" aria-label="Nota sobre el sitio" onMouseDown={(e) => e.stopPropagation()}>
      <div className="nb-cab">
        <StickyNote size={18} />
        <b>Sitio en remodelación</b>
        <button className="nb-x" onClick={onCerrar} aria-label="Cerrar nota"><X size={16} /></button>
      </div>
      <p>Mi portafolio es un escritorio: abre las carpetas, mueve los íconos y conoce lo que he construido.</p>
      <p className="nb-sub">Ya puedes</p>
      <ul>
        <li><button onClick={() => abrir('proyectos')}>Ver mis proyectos</button>: qué resuelve cada uno y su código en GitHub.</li>
        <li><button onClick={() => abrir('asistente')}>Hablar con {IA_NOMBRE}</button>, mi asistente, escribiendo o con tu voz.</li>
        <li><button onClick={() => abrir('recibir-cv')}>Recibir mi CV</button> en tu correo o por WhatsApp, o pedírselo a {IA_NOMBRE}.</li>
      </ul>
    </div>
  );
};

export const NotaEscritorio: React.FC = () => {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <button className="nb-postit" onMouseDown={(e) => e.stopPropagation()} onClick={() => setAbierta(!abierta)} aria-label="Nota: sitio en remodelación" aria-expanded={abierta}>
        <span className="nb-postit-txt">Léeme</span>
        <Sparkles size={14} className="nb-chispa" />
      </button>
      {abierta && (
        <div className="nb-pop">
          <Contenido onCerrar={() => setAbierta(false)} />
        </div>
      )}
    </>
  );
};

export const NotaTelefono: React.FC = () => {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <button
        className="nb-chip"
        onClick={(e) => {
          e.stopPropagation();
          setAbierta(true);
        }}
        aria-label="Nota: sitio en remodelación"
      >
        <StickyNote size={12} /> Nota
      </button>
      {abierta && (
        <div className="nb-velo" onClick={() => setAbierta(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <Contenido onCerrar={() => setAbierta(false)} />
          </div>
        </div>
      )}
    </>
  );
};
