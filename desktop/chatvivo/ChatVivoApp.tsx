import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MessagesSquare, Send, X } from 'lucide-react';
import { VerikIcono } from '../VerikCara';
import './chatvivo.css';
import {
  estadoServidor, vivoEnviar, vivoIniciar, vivoMensajes, type MensajeVivo, type SesionVivo,
} from '../../services/chatService';
import { useDesktop } from '../store';
import { avisarSiNoSeVe, IA_NOMBRE } from '../notificaciones';

// Chat en vivo: lo que el visitante escribe le llega a Nelver por Telegram, y su respuesta aparece aquí.

// La conversación se guarda en este navegador (sesión y mensajes) por un día: si el visitante cierra la
// página o el servidor se reinicia, al volver ve el hilo completo y sigue en el mismo chat.
const CLAVE = 'nl-vivo';
const DURA_MS = 24 * 3600e3;
interface Guardado {
  sesion: SesionVivo;
  mensajes: MensajeVivo[];
  ts: number;
}
const leerGuardado = (): Guardado | null => {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || 'null') as Guardado | null;
    return g && g.sesion && Date.now() - g.ts < DURA_MS ? g : null;
  } catch {
    return null;
  }
};
const guardar = (sesion: SesionVivo | null, mensajes: MensajeVivo[] = []) => {
  try {
    if (sesion) localStorage.setItem(CLAVE, JSON.stringify({ sesion, mensajes: mensajes.slice(-200), ts: Date.now() }));
    else localStorage.removeItem(CLAVE);
  } catch {
    /* sin almacenamiento */
  }
};
// Une los mensajes nuevos con los que ya había, sin repetir.
const clave = (m: MensajeVivo) => m.uid || `${m.de}|${m.ts}|${m.texto}`;
const unir = (antes: MensajeVivo[], nuevos: MensajeVivo[]) => {
  const vistos = new Set(antes.map(clave));
  return [...antes, ...nuevos.filter((m) => !vistos.has(clave(m)))].sort((a, b) => a.ts - b.ts);
};
const hora = (ts: number) => new Date(ts).toLocaleTimeString('es-CR', { hour: 'numeric', minute: '2-digit' });
const ESPERA_AVISO_MS = 3 * 60e3;

const ChatVivoApp: React.FC = () => {
  const [disponible, setDisponible] = useState<boolean | null>(null);
  const [inicial] = useState(leerGuardado);
  const [sesion, setSesion] = useState<SesionVivo | null>(inicial?.sesion ?? null);
  const [nombre, setNombre] = useState('');
  const [mensajes, setMensajes] = useState<MensajeVivo[]>(inicial?.mensajes ?? []);
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [ahora, setAhora] = useState(Date.now());
  const [confirmarFin, setConfirmarFin] = useState(false);
  const ultimo = useRef(0);
  const lista = useRef<HTMLDivElement>(null);
  const openApp = useDesktop((s) => s.openApp);

  useEffect(() => {
    estadoServidor().then((e) => setDisponible(e.telegram));
  }, []);

  // Trae los mensajes nuevos cada pocos segundos mientras el chat está abierto.
  const traer = async (s: SesionVivo) => {
    let r = await vivoMensajes(s, ultimo.current);
    // El servidor se reinició: tiene menos mensajes de los que ya vimos. Se pide todo y se une sin repetir.
    if (r.total < ultimo.current) r = await vivoMensajes(s, 0);
    ultimo.current = r.total;
    if (!r.mensajes.length) return;
    let llegoDeNelver: MensajeVivo | undefined;
    setMensajes((m) => {
      const juntos = unir(m, r.mensajes);
      if (juntos.length > m.length) llegoDeNelver = juntos.slice(m.length).filter((x) => x.de === 'nelver').pop();
      return juntos;
    });
    if (llegoDeNelver) avisarSiNoSeVe('chat-vivo', 'Nelver te respondió', llegoDeNelver.texto);
  };
  useEffect(() => {
    if (!sesion) return;
    let vivo = true;
    let t: ReturnType<typeof setTimeout>;
    const ciclo = async () => {
      if (document.visibilityState === 'visible') {
        try {
          await traer(sesion);
        } catch (e) {
          if ((e as { status?: number }).status === 404 && vivo) {
            guardar(null);
            setSesion(null);
            setError('La conversación anterior se cerró. Puedes empezar otra.');
          }
        }
      }
      if (vivo) t = setTimeout(ciclo, 2500);
    };
    ultimo.current = 0;
    ciclo();
    const reloj = setInterval(() => setAhora(Date.now()), 15e3);
    return () => {
      vivo = false;
      clearTimeout(t);
      clearInterval(reloj);
    };
  }, [sesion]);

  // Cada cambio queda guardado en este navegador.
  useEffect(() => {
    if (sesion) guardar(sesion, mensajes);
  }, [sesion, mensajes]);

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: 'smooth' });
  }, [mensajes.length]);

  const empezar = async () => {
    setOcupado(true);
    setError('');
    try {
      const s = await vivoIniciar(nombre.trim());
      setMensajes([]);
      setSesion(s);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setOcupado(false);
    }
  };
  const enviar = async () => {
    const t = texto.trim();
    if (!t || !sesion || ocupado) return;
    setOcupado(true);
    setError('');
    try {
      await vivoEnviar(sesion, t);
      setTexto('');
      await traer(sesion);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setOcupado(false);
    }
  };
  const terminar = () => {
    guardar(null);
    setSesion(null);
    setMensajes([]);
  };

  if (disponible === null) return <div className="cv-root cv-centro"><Loader2 className="vk-gira" size={22} /></div>;

  if (!disponible && !sesion)
    return (
      <div className="cv-root cv-centro">
        <span className="cv-ico"><MessagesSquare size={26} /></span>
        <h2>Chat con Nelver</h2>
        <p>El chat en vivo no está disponible en este momento.</p>
        <div className="cv-btns">
          <button className="cv-btn cv-btn-primario" onClick={() => openApp('contacto')}>Ver contacto</button>
          <button className="cv-btn" onClick={() => openApp('asistente')}><VerikIcono size={16} /> Preguntar a {IA_NOMBRE}</button>
        </div>
      </div>
    );

  if (!sesion)
    return (
      <div className="cv-root cv-centro">
        <span className="cv-ico"><MessagesSquare size={26} /></span>
        <h2>Habla con Nelver en vivo</h2>
        <p>Tus mensajes le llegan a su teléfono y te responde aquí mismo. Si no está disponible, {IA_NOMBRE} te ayuda mientras tanto.</p>
        <label className="cv-label" htmlFor="cv-nombre">¿Cómo te llamas? <span>(opcional)</span></label>
        <input id="cv-nombre" className="cv-input" value={nombre} maxLength={60} placeholder="Ana Rodríguez" onChange={(e) => setNombre(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && empezar()} />
        {error && <p className="cv-error">{error}</p>}
        <button className="cv-btn cv-btn-primario cv-ancho" disabled={ocupado} onClick={empezar}>
          {ocupado ? <Loader2 size={15} className="vk-gira" /> : <MessagesSquare size={15} />} Empezar chat
        </button>
      </div>
    );

  const primero = mensajes.find((m) => m.de === 'visitante');
  const respondio = mensajes.some((m) => m.de === 'nelver');
  const tarda = !!primero && !respondio && ahora - primero.ts > ESPERA_AVISO_MS;

  return (
    <div className="cv-root">
      <header className="cv-cab">
        <span className="cv-avatar">NL</span>
        <div className="cv-cab-txt"><b>Nelver López</b><span>{respondio ? 'En línea' : 'Le avisé a su teléfono'}</span></div>
        {confirmarFin ? (
          <span className="cv-fin">
            ¿Terminar el chat?
            <button className="cv-fin-si" onClick={() => { setConfirmarFin(false); terminar(); }}>Sí</button>
            <button onClick={() => setConfirmarFin(false)}>No</button>
          </span>
        ) : (
          <button className="cv-icono" onClick={() => setConfirmarFin(true)} title="Terminar chat" aria-label="Terminar chat"><X size={17} /></button>
        )}
      </header>
      <div className="cv-lista" ref={lista} aria-live="polite">
        <p className="cv-sistema">Hola{sesion.nombre && sesion.nombre !== 'Visitante' ? `, ${sesion.nombre}` : ''}. Escribe tu mensaje y Nelver te responde por aquí.</p>
        {mensajes.map((m) => (
          <div key={m.n} className={'cv-msg ' + (m.de === 'nelver' ? 'cv-de-nelver' : 'cv-mio')}>
            <p>{m.texto}</p>
            <time>{hora(m.ts)}</time>
          </div>
        ))}
        {tarda && (
          <p className="cv-sistema">
            Nelver puede tardar un poco. Si prefieres, <button onClick={() => openApp('recibir-cv')}>recibe su CV</button> o{' '}
            <button onClick={() => openApp('asistente')}>pregúntale a {IA_NOMBRE}</button>.
          </p>
        )}
      </div>
      {error && <p className="cv-error cv-error-pie">{error}</p>}
      <form className="cv-pie" onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <input className="cv-input" value={texto} maxLength={1500} placeholder="Escribe tu mensaje…" onChange={(e) => setTexto(e.target.value)} aria-label="Mensaje para Nelver" />
        <button className="cv-enviar" disabled={!texto.trim() || ocupado} aria-label="Enviar">
          {ocupado ? <Loader2 size={17} className="vk-gira" /> : <Send size={17} />}
        </button>
      </form>
    </div>
  );
};

export default ChatVivoApp;
