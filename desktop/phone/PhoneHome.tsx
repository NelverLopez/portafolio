import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BatteryFull, Hand, Circle, CloudRain, Inbox, Ghost, Mail, Maximize, Minimize, Signal, Snowflake, Square, Sun, Triangle, Wifi, X } from 'lucide-react';
import { usePantallaCompleta, volverAPantallaCompleta } from '../fullscreen';
import { AvisoFlotante, ListaNotificaciones } from '../NotificacionesUI';
import { IA_NOMBRE, useNotificaciones } from '../notificaciones';
import { NotaTelefono } from '../Nota';
import './phone.css';
import VerikAvatar from '../VerikAvatar';
import { FRASE, INITIAL_CV_DATA } from '../../constants';
import { APPS, AppDef, getApp } from '../apps';
import { renderApp } from '../content';
import MoodOpciones, { iconoAmbiente } from '../MoodOpciones';
import { CLIMA_LABEL, FIESTA_LABEL, PART_LABEL } from '../season';
import { useDesktop } from '../store';
import Wallpaper from '../Wallpaper';

// Pantalla de inicio estilo Android para el celular: widgets, carpetas con las apps agrupadas,
// dock, y las apps a pantalla completa con los botones atrás, inicio y recientes.

interface Carpeta {
  id: string;
  nombre: string;
  apps: string[];
}

const CARPETAS: Carpeta[] = [];
// Cada elemento de la pantalla de inicio es una carpeta o una app suelta.
const INICIO: string[] = ['proyectos', 'cv', 'asistente', 'chat-vivo', 'recibir-cv', 'contacto'];
// Verik no va en el dock: tiene su avatar fijo en la esquina.
const DOCK: string[] = ['contacto', 'cv', 'chat-vivo', 'proyectos'];

// Nombres cortos para que quepan bajo el icono.
const NOMBRE_CORTO: Record<string, string> = {};
const nombre = (a: AppDef) => NOMBRE_CORTO[a.id] ?? a.label;

// Preferencias del teléfono guardadas en este navegador: orden de los íconos y tipo de navegación.
const leerLocal = <T,>(k: string, def: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : def;
  } catch {
    return def;
  }
};
const guardarLocal = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* sin almacenamiento */
  }
};
const ordenInicial = () => {
  const g = leerLocal<string[]>('nl-inicio', []);
  // Solo vale si tiene exactamente los mismos íconos (por si cambian en una versión nueva).
  return g.length === INICIO.length && INICIO.every((id) => g.includes(id)) ? g : INICIO;
};
// Todas las apps para el cajón (lo que se abre al deslizar hacia arriba en el inicio).
const TODAS = APPS.filter((a) => a.id !== 'bienvenida' && !a.id.startsWith('pres-')).sort((a, b) => nombre(a).localeCompare(nombre(b), 'es'));


const Tile: React.FC<{ app: AppDef; size?: number }> = ({ app, size = 54 }) => {
  const I = app.icon;
  return (
    <span className="ph-tile" style={{ background: app.color, width: size, height: size, borderRadius: size * 0.3 }}>
      <I size={size * 0.48} color="#fff" />
    </span>
  );
};

const useHora = () => {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  return now;
};

const PhoneHome: React.FC = () => {
  const wins = useDesktop((s) => s.wins);
  const activeId = useDesktop((s) => s.activeId);
  const climaActual = useDesktop((s) => s.clima);
  const fiesta = useDesktop((s) => s.fiesta);
  const infoClima = useDesktop((s) => s.infoClima);
  const part = useDesktop((s) => s.part);
  const { openApp, closeApp, minimizeApp, focusApp, setMood } = useDesktop.getState();
  const [carpeta, setCarpeta] = useState<Carpeta | null>(null);
  const [recientes, setRecientes] = useState(false);
  const [clima, setClima] = useState(false);
  const [cortina, setCortina] = useState(false);
  const [cajon, setCajon] = useState(false);
  const [orden, setOrden] = useState<string[]>(ordenInicial);
  const [editando, setEditando] = useState(false);
  const [arrastre, setArrastre] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [gestos, setGestos] = useState<boolean>(() => leerLocal<string>('nl-navegacion', 'botones') === 'gestos');
  const toque = useRef<{ id: string; x: number; y: number; t: ReturnType<typeof setTimeout> | null; arrastrando: boolean; largo: boolean } | null>(null);
  const gesto = useRef<{ x: number; y: number; zona: 'abajo' | 'izq' | 'der' | 'inicio' | null } | null>(null);
  const noLeidas = useNotificaciones((s) => s.items.filter((x) => !x.leida).length);
  const notifs = useNotificaciones((s) => s.items);
  const appsConAviso = React.useMemo(() => Array.from(new Set(notifs.filter((x) => !x.leida).map((x) => x.app))), [notifs]);
  const now = useHora();
  const fs = usePantallaCompleta();
  const c = INITIAL_CV_DATA;

  const abiertas = Object.values(wins).filter((w) => w.open).sort((a, b) => b.z - a.z);
  const visible = abiertas.find((w) => !w.minimized && w.id === activeId) ?? null;

  // El botón atrás del teléfono cierra la app que está al frente.
  const visibleRef = useRef(visible?.id ?? null);
  visibleRef.current = visible?.id ?? null;
  useEffect(() => {
    const onPop = () => {
      const id = visibleRef.current;
      if (id) closeApp(id);
      else {
        setCarpeta(null);
        setRecientes(false);
        setCajon(false);
        setEditando(false);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [closeApp]);

  const abrir = (id: string) => {
    setCarpeta(null);
    setRecientes(false);
    setCajon(false);
    setEditando(false);
    try {
      window.history.pushState({ app: id }, '');
    } catch {
      /* algunos visores no permiten historial */
    }
    openApp(id);
  };
  const atras = () => {
    if (carpeta || recientes || clima || cortina || cajon || editando) {
      setCarpeta(null);
      setRecientes(false);
      setClima(false);
      setCortina(false);
      setCajon(false);
      setEditando(false);
      return;
    }
    if (visible) closeApp(visible.id);
  };
  const inicio = () => {
    setCarpeta(null);
    setRecientes(false);
    setClima(false);
    setCortina(false);
    setCajon(false);
    setEditando(false);
    if (visible) minimizeApp(visible.id);
  };
  const cambiarNavegacion = (g: boolean) => {
    setGestos(g);
    guardarLocal('nl-navegacion', g ? 'gestos' : 'botones');
  };

  // ----- Gestos: bordes para regresar, desde abajo hacia arriba para ir al inicio o abrir todas las apps -----
  const alEmpezarGesto = (e: React.TouchEvent) => {
    if (e.touches.length !== 1 || toque.current?.arrastrando) return;
    const { clientX: x, clientY: y } = e.touches[0];
    const alto = window.innerHeight;
    const ancho = window.innerWidth;
    let zona: 'abajo' | 'izq' | 'der' | 'inicio' | null = null;
    if (gestos && y > alto - 40) zona = 'abajo';
    else if (gestos && x < 22) zona = 'izq';
    else if (gestos && x > ancho - 22) zona = 'der';
    else if (!visible && !cajon && !carpeta && !cortina && !recientes) zona = 'inicio';
    gesto.current = { x, y, zona };
  };
  const alTerminarGesto = (e: React.TouchEvent) => {
    const g = gesto.current;
    gesto.current = null;
    if (!g?.zona || toque.current?.arrastrando || editando) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - g.x;
    const dy = t.clientY - g.y;
    if (g.zona === 'abajo' && dy < -45) {
      if (visible || carpeta || recientes || clima || cortina || cajon) inicio();
      else setCajon(true);
    } else if ((g.zona === 'izq' && dx > 60) || (g.zona === 'der' && dx < -60)) {
      if (Math.abs(dy) < 80) atras();
    } else if (g.zona === 'inicio' && dy < -110 && Math.abs(dx) < 70) {
      const home = document.querySelector('.ph-home');
      const alFondo = !home || home.scrollTop + home.clientHeight >= home.scrollHeight - 4;
      if (alFondo) setCajon(true);
    }
  };

  // ----- Mantener presionado para mover íconos del inicio -----
  const tocarIcono = (id: string) => (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = e.currentTarget as HTMLElement;
    const pid = e.pointerId;
    const empezar = () => {
      if (!toque.current) return;
      toque.current.largo = true;
      toque.current.arrastrando = true;
      setEditando(true);
      try {
        el.setPointerCapture(pid);
      } catch {
        /* sin captura */
      }
      navigator.vibrate?.(15);
    };
    toque.current = { id, x: e.clientX, y: e.clientY, t: null, arrastrando: false, largo: false };
    if (editando) {
      toque.current.arrastrando = true;
      try {
        el.setPointerCapture(pid);
      } catch {
        /* sin captura */
      }
    } else toque.current.t = setTimeout(empezar, 450);
  };
  const moverIcono = (e: React.PointerEvent) => {
    const s = toque.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.arrastrando) {
      // Se movió antes de tiempo: era un desplazamiento, no una pulsación larga.
      if (Math.hypot(dx, dy) > 10 && s.t) {
        clearTimeout(s.t);
        s.t = null;
      }
      return;
    }
    if (Math.hypot(dx, dy) > 6) setArrastre({ id: s.id, dx, dy });
  };
  const soltarIcono = (e: React.PointerEvent) => {
    const s = toque.current;
    if (s?.t) clearTimeout(s.t);
    if (!s) return;
    if (s.arrastrando && arrastre) {
      const bajo = document.elementsFromPoint(e.clientX, e.clientY).map((x) => (x as HTMLElement).closest?.('[data-icono]') as HTMLElement | null).find((x) => x && x.dataset.icono !== s.id);
      const otro = bajo?.dataset.icono;
      if (otro) {
        setOrden((o) => {
          const n = [...o];
          const a = n.indexOf(s.id);
          const b = n.indexOf(otro);
          [n[a], n[b]] = [n[b], n[a]];
          guardarLocal('nl-inicio', n);
          return n;
        });
      }
    }
    setArrastre(null);
    // Que el toque largo o el arrastre no abran la app al soltar.
    setTimeout(() => {
      toque.current = null;
    }, 0);
  };
  const clicIcono = (accion: () => void) => (e: React.MouseEvent) => {
    if (toque.current?.largo || toque.current?.arrastrando || editando) {
      e.preventDefault();
      return;
    }
    accion();
  };

  const ThemeIcon = iconoAmbiente(climaActual, part);
  const appVisible = visible ? getApp(visible.id) : null;

  const propsIcono = (id: string) => ({
    'data-icono': id,
    className: 'ph-app' + (editando ? ' ph-app-edita' : '') + (arrastre?.id === id ? ' ph-app-arrastre' : ''),
    style: arrastre?.id === id ? { transform: `translate(${arrastre.dx}px, ${arrastre.dy}px) scale(1.1)` } : undefined,
    onPointerDown: tocarIcono(id),
    onPointerMove: moverIcono,
    onPointerUp: soltarIcono,
    onPointerCancel: soltarIcono,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  const icono = (id: string) => {
    const f = CARPETAS.find((x) => x.id === id);
    if (f) {
      const apps = f.apps.map((a) => getApp(a)!).filter(Boolean);
      return (
        <button key={id} {...propsIcono(id)} onClick={clicIcono(() => setCarpeta(f))} aria-label={`Carpeta ${f.nombre}, ${apps.length} apps`}>
          <span className="ph-folder">
            {apps.slice(0, 4).map((a) => (
              <Tile key={a.id} app={a} size={22} />
            ))}
          </span>
          <span className="ph-label">{f.nombre}</span>
        </button>
      );
    }
    const a = getApp(id)!;
    return (
      <button key={id} {...propsIcono(id)} onClick={clicIcono(() => abrir(id))}>
        <Tile app={a} />
        <span className="ph-label">{nombre(a)}</span>
      </button>
    );
  };

  return (
    <div
      className={'ph-root' + (gestos ? ' ph-gestos' : '')}
      onTouchStart={alEmpezarGesto}
      onTouchEnd={alTerminarGesto}
    >
      <Wallpaper mobile />

      <header
        className="ph-status"
        role="button"
        tabIndex={0}
        aria-label={`Abrir notificaciones${noLeidas ? `, ${noLeidas} nuevas` : ''}`}
        onClick={() => { setCortina(true); useNotificaciones.getState().setCentro(false); useNotificaciones.getState().marcarLeidas(); }}
        onKeyDown={(e) => e.key === 'Enter' && setCortina(true)}
      >
        <span>{now.toLocaleTimeString('es-CR', { hour: 'numeric', minute: '2-digit' })}</span>
        {appsConAviso.slice(0, 3).map((id) => {
          const a = getApp(id);
          if (!a) return null;
          const I = a.icon;
          return <I key={id} size={13} className="ph-status-ico" />;
        })}
        <NotaTelefono />
        <span className="ph-flex" />
        {fs.disponible && (
          <button className="ph-fs" onClick={(e) => { e.stopPropagation(); fs.alternar(); }} aria-label={fs.activa ? 'Salir de pantalla completa' : 'Pantalla completa'}>
            {fs.activa ? <Minimize size={14} /> : <Maximize size={14} />}
          </button>
        )}
        <Signal size={14} /> <Wifi size={14} /> <BatteryFull size={16} />
      </header>

      <main className="ph-home" aria-hidden={!!visible} onClick={volverAPantallaCompleta}>
        <button className="ph-glance" onClick={() => setClima(true)} aria-label="Ambiente del fondo">
          <span className="ph-glance-fecha">
            {now.toLocaleDateString('es-CR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </span>
          <span className="ph-glance-clima">
            <ThemeIcon size={16} /> {CLIMA_LABEL[climaActual]}{infoClima?.temperatura != null ? ` ${infoClima.temperatura}°` : ''} · {fiesta !== 'ninguna' ? FIESTA_LABEL[fiesta] : PART_LABEL[part]}
          </span>
        </button>

        <section className="ph-widget" aria-label="Presentación">
          <p className="ph-widget-eyebrow">Portafolio</p>
          <p className="ph-widget-nombre">{c.name}</p>
          <p className="ph-widget-titulo">{FRASE}</p>
          <div className="ph-widget-btns">
            <button className="ph-btn ph-btn-primario" onClick={() => abrir('recibir-cv')}>
              <Inbox size={15} /> Enviar CV
            </button>
            <button className="ph-btn" onClick={() => abrir('contacto')}>
              <Mail size={15} /> Contactar
            </button>
          </div>
          <button className="ph-widget-link" onClick={() => abrir('proyectos')}>Ver los proyectos →</button>
        </section>

        {editando && (
          <div className="ph-editar">
            <span>Arrastra un ícono sobre otro para cambiarlos de lugar</span>
            <button onClick={() => setEditando(false)}>Listo</button>
          </div>
        )}
        <div className="ph-grid">{orden.map(icono)}</div>

        <div className="ph-dots" aria-hidden="true"><span className="ph-dot-on" /></div>
        <nav className="ph-dock" aria-label="Dock">
          {DOCK.map((id) => {
            const a = getApp(id)!;
            return (
              <button key={id} className="ph-app ph-app-dock" onClick={() => abrir(id)} aria-label={nombre(a)}>
                <Tile app={a} size={50} />
              </button>
            );
          })}
        </nav>
      </main>

      {carpeta && (
        <div className="ph-velo" onClick={() => setCarpeta(null)}>
          <div className="ph-carpeta" role="dialog" aria-label={`Carpeta ${carpeta.nombre}`} onClick={(e) => e.stopPropagation()}>
            <p className="ph-carpeta-nombre">{carpeta.nombre}</p>
            <div className="ph-carpeta-grid">
              {carpeta.apps.map((id) => {
                const a = getApp(id);
                if (!a) return null;
                return (
                  <button key={id} className="ph-app ph-app-claro" onClick={() => abrir(id)}>
                    <Tile app={a} size={52} />
                    <span className="ph-label">{nombre(a)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {clima && (
        <div className="ph-velo ph-velo-abajo" onClick={() => setClima(false)}>
          <div className="ph-hoja" role="dialog" aria-label="Ambiente del fondo" onClick={(e) => e.stopPropagation()}>
            <MoodOpciones p="ph" />
          </div>
        </div>
      )}

      {recientes && (
        <div className="ph-recientes" onClick={() => setRecientes(false)}>
          <p className="ph-recientes-tit">{abiertas.length ? 'Apps abiertas' : 'No hay apps abiertas'}</p>
          <div className="ph-recientes-lista">
            {abiertas.map((w) => {
              const a = getApp(w.id)!;
              return (
                <div key={w.id} className="ph-reciente" onClick={(e) => e.stopPropagation()}>
                  <button className="ph-reciente-abrir" onClick={() => { setRecientes(false); focusApp(w.id); }}>
                    <Tile app={a} size={36} />
                    <span>{nombre(a)}</span>
                  </button>
                  <button className="ph-reciente-x" onClick={() => closeApp(w.id)} aria-label={`Cerrar ${a.title}`}><X size={18} /></button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Apps abiertas: se quedan montadas aunque no se vean, para no perder su estado. */}
      {abiertas.map((w) => {
        const a = getApp(w.id)!;
        const ver = visible?.id === w.id;
        return (
          <section key={w.id} className={'ph-appwin' + (ver ? ' ph-appwin-on' : '')} aria-hidden={!ver} aria-label={a.title}>
            <div className="ph-appbar">
              <button className="ph-appbar-btn" onClick={() => closeApp(w.id)} aria-label="Volver"><ArrowLeft size={20} /></button>
              <Tile app={a} size={24} />
              <span className="ph-appbar-tit">{a.title}</span>
            </div>
            <div className="ph-appbody">{renderApp(w.id)}</div>
          </section>
        );
      })}

      {cajon && (
        <div className="ph-cajon" role="dialog" aria-label="Todas las apps">
          <button className="ph-cajon-asa" onClick={() => setCajon(false)} aria-label="Cerrar todas las apps"><span /></button>
          <div className="ph-cajon-grid">
            {TODAS.map((a) => (
              <button key={a.id} className="ph-app" onClick={() => abrir(a.id)}>
                <Tile app={a} />
                <span className="ph-label">{nombre(a)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {cortina && (
        <div className="ph-cortina-velo" onClick={() => setCortina(false)}>
          <div className="ph-cortina" role="dialog" aria-label="Notificaciones" onClick={(e) => e.stopPropagation()}>
            <p className="ph-cortina-hora">{now.toLocaleTimeString('es-CR', { hour: 'numeric', minute: '2-digit' })}</p>
            <p className="ph-cortina-fecha">{now.toLocaleDateString('es-CR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <div className="ph-rapidos">
              {fs.disponible && (
                <button className={'ph-rapido' + (fs.activa ? ' ph-rapido-on' : '')} onClick={fs.alternar}>
                  {fs.activa ? <Minimize size={18} /> : <Maximize size={18} />} Pantalla completa
                </button>
              )}
              <button className={'ph-rapido' + (gestos ? ' ph-rapido-on' : '')} onClick={() => cambiarNavegacion(!gestos)}>
                <Hand size={18} /> Gestos
              </button>
              <button className="ph-rapido" onClick={() => { setCortina(false); setClima(true); }}>
                <ThemeIcon size={18} /> Ambiente
              </button>
              <button className="ph-rapido" onClick={() => abrir('asistente')}>
                {React.createElement(getApp('asistente')!.icon, { size: 18 })} Hablar con {IA_NOMBRE}
              </button>
            </div>
            <ListaNotificaciones variante="tel" />
            <button className="ph-cortina-asa" onClick={() => setCortina(false)} aria-label="Cerrar notificaciones"><span /></button>
          </div>
        </div>
      )}

      <AvisoFlotante variante="tel" />

      {!visible && <VerikAvatar mobile onAbrir={() => abrir('asistente')} />}
      {gestos ? (
        <footer className="ph-nav ph-nav-gestos" aria-label="Navegación por gestos">
          <button className="ph-barra-gesto" onClick={() => (visible || cajon || carpeta ? inicio() : setCajon(true))} aria-label={visible ? 'Ir al inicio' : 'Todas las apps'}><span /></button>
        </footer>
      ) : (
      <footer className="ph-nav" aria-label="Navegación">
        <button onClick={atras} aria-label="Atrás"><Triangle size={16} style={{ transform: 'rotate(-90deg)' }} /></button>
        <button onClick={inicio} aria-label="Inicio"><Circle size={18} /></button>
        <button onClick={() => { setCarpeta(null); setRecientes(!recientes); }} aria-label="Apps recientes"><Square size={15} /></button>
      </footer>
      )}
      {appVisible && <span className="ph-sr" aria-live="polite">{appVisible.title} abierta</span>}
    </div>
  );
};

export default PhoneHome;
