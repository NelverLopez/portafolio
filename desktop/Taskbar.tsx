import React, { useEffect, useState } from 'react';
import { CloudRain, Ghost, LayoutGrid, Maximize, Minimize, Snowflake, Sun } from 'lucide-react';
import { usePantallaCompleta } from './fullscreen';
import { Campana } from './NotificacionesUI';
import { APPS, getApp } from './apps';
import MoodOpciones, { iconoAmbiente } from './MoodOpciones';
import { useDesktop } from './store';


const Clock: React.FC = () => {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="dk-clock">
      {now.toLocaleTimeString('es-CR', { hour: 'numeric', minute: '2-digit' })}
    </span>
  );
};

const Taskbar: React.FC<{ mobile: boolean }> = ({ mobile }) => {
  const wins = useDesktop((s) => s.wins);
  const activeId = useDesktop((s) => s.activeId);
  const startOpen = useDesktop((s) => s.startOpen);
  const moodOpen = useDesktop((s) => s.moodOpen);
  const clima = useDesktop((s) => s.clima);
  const part = useDesktop((s) => s.part);
  const { openApp, focusApp, minimizeApp, setStartOpen, setMoodOpen, setMood } = useDesktop.getState();
  const MoodIcon = iconoAmbiente(clima, part);
  const fs = usePantallaCompleta();
  const open = Object.values(wins).filter((w) => w.open);

  return (
    <>
      {startOpen && (
        <div className="dk-popup dk-start" role="menu" aria-label="Menú de inicio">
          <p className="dk-popup-title">Proyectos y apps</p>
          {APPS.filter((a) => a.id !== 'bienvenida').map((a) => {
            const I = a.icon;
            return (
              <button key={a.id} className="dk-start-item" role="menuitem" onClick={() => openApp(a.id)}>
                <I size={16} style={{ color: a.color }} /> {a.title}
              </button>
            );
          })}
          <button className="dk-start-item" role="menuitem" onClick={() => openApp('bienvenida')}>
            {React.createElement(getApp('bienvenida')!.icon, { size: 16, style: { color: '#7c5cff' } })} Bienvenida
          </button>
        </div>
      )}

      {moodOpen && (
        <div className="dk-popup dk-mood" role="dialog" aria-label="Ambiente del fondo">
          <MoodOpciones p="dk" />
        </div>
      )}

      <footer className="dk-taskbar">
        <button
          className={'dk-task-start' + (startOpen ? ' dk-on' : '')}
          onClick={() => setStartOpen(!startOpen)}
          aria-label="Inicio"
          aria-expanded={startOpen}
        >
          <LayoutGrid size={20} />
        </button>
        {!mobile && (
          <div className="dk-tasks">
            {open.map((w) => {
              const a = getApp(w.id)!;
              const I = a.icon;
              const isActive = activeId === w.id && !w.minimized;
              return (
                <button
                  key={w.id}
                  className={'dk-task' + (isActive ? ' dk-on' : '')}
                  onClick={() => (isActive ? minimizeApp(w.id) : focusApp(w.id))}
                >
                  <I size={15} style={{ color: a.color }} />
                  <span>{a.label}</span>
                </button>
              );
            })}
          </div>
        )}
        {mobile && <span style={{ flex: 1 }} />}
        <div className="dk-tray">
          {fs.disponible && (
            <button className="dk-tray-btn" onClick={fs.alternar} aria-label={fs.activa ? 'Salir de pantalla completa' : 'Pantalla completa'} title={fs.activa ? 'Salir de pantalla completa' : 'Pantalla completa'}>
              {fs.activa ? <Minimize size={17} /> : <Maximize size={17} />}
            </button>
          )}
          <button className="dk-tray-btn" onClick={() => setMoodOpen(!moodOpen)} aria-label="Ambiente del fondo">
            <MoodIcon size={17} />
          </button>
          <Campana />
          <Clock />
        </div>
      </footer>
    </>
  );
};

export default Taskbar;
