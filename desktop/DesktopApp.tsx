import React, { useEffect, useState } from 'react';
import './desktop.css';
import { useDynamicFavicon } from '../src/hooks/useDynamicFavicon';
import { APPS } from './apps';
import { renderApp } from './content';
import { useDesktop } from './store';
import Taskbar from './Taskbar';
import Wallpaper from './Wallpaper';
import WindowView from './Window';
import PhoneHome from './phone/PhoneHome';
import { usePantallaCompleta, volverAPantallaCompleta } from './fullscreen';
import Intro from './Intro';
import VerikSaludo from './VerikSaludo';
import VerikAvatar from './VerikAvatar';
import IconosEscritorio from './IconosEscritorio';
import { useAmbiente } from './ambiente';
import { useProyectos } from './presentacion/github';
import { NotaEscritorio } from './Nota';
import { AvisoFlotante, CentroPC } from './NotificacionesUI';
import { useNotificaciones } from './notificaciones';

const TASKBAR_H = 48;

function useIsMobile() {
  const q = '(max-width: 767px)';
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const f = () => setM(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);
  return m;
}

const DesktopApp: React.FC = () => {
  useDynamicFavicon();
  const mobile = useIsMobile();
  usePantallaCompleta();
  // Hora, clima real y fechas especiales del fondo
  useAmbiente();
  // Proyectos publicados en GitHub (aparecen solos en la carpeta Proyectos)
  useEffect(() => {
    useProyectos.getState().cargar();
  }, []);
  const wins = useDesktop((s) => s.wins);
  const { openApp, setStartOpen, setMoodOpen } = useDesktop.getState();
  const [selected, setSelected] = useState<string | null>(null);

  // La ventana de bienvenida se abre sola al entrar (en celular va en la pantalla de inicio).
  useEffect(() => {
    if (!mobile && !useDesktop.getState().wins['bienvenida']) openApp('bienvenida');
  }, [mobile, openApp]);

  const icons = APPS.filter((a) => a.onDesktop);

  // En celular: inicio estilo Android con carpetas, dock y apps a pantalla completa.
  if (mobile)
    return (
      <>
        <PhoneHome />
        <VerikSaludo mobile />
        <Intro mobile />
      </>
    );

  return (
    <div
      className="dk-root"
      onClick={(e) => {
        // Tocar el fondo o un ícono del escritorio vuelve a la pantalla completa (no dentro de ventanas ni la barra).
        const t = e.target as HTMLElement;
        if (!t.closest('.dk-layer, .dk-taskbar, .dk-popup, .nb-postit, .va-root, .vs-root')) volverAPantallaCompleta();
      }}
      onMouseDown={() => { setStartOpen(false); setMoodOpen(false); if (useNotificaciones.getState().centroAbierto) useNotificaciones.getState().setCentro(false); }}>
      <Wallpaper mobile={mobile} />

      {mobile ? (
        <main className="dk-m-home" style={{ bottom: TASKBAR_H }}>
          <section className="dk-m-card">{renderApp('bienvenida')}</section>
          <div className="dk-m-grid">
            {icons.map((a) => {
              const I = a.icon;
              return (
                <button key={a.id} className="dk-icon" onClick={() => openApp(a.id)}>
                  <span className="dk-icon-tile" style={{ background: a.color }}>
                    <I size={26} color="#fff" />
                  </span>
                  <span className="dk-icon-label">{a.label}</span>
                </button>
              );
            })}
          </div>
        </main>
      ) : (
        <IconosEscritorio apps={icons} bottom={TASKBAR_H} seleccionado={selected} onSeleccionar={setSelected} onAbrir={openApp} />
      )}

      <div className="dk-layer" style={{ bottom: TASKBAR_H }} onMouseDown={(e) => e.stopPropagation()}>
        {Object.keys(wins)
          .filter((id) => wins[id].open)
          .map((id) => (
            <WindowView key={id} id={id} mobile={mobile} taskbarH={0} />
          ))}
      </div>

      <div onMouseDown={(e) => e.stopPropagation()}>
        <Taskbar mobile={mobile} />
        <CentroPC />
      </div>
      <AvisoFlotante variante="pc" />
      <NotaEscritorio />
      <VerikAvatar mobile={false} onAbrir={() => useDesktop.getState().openApp('asistente')} />
      <VerikSaludo mobile={false} />
      <Intro mobile={false} />
    </div>
  );
};

export default DesktopApp;
