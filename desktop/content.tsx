import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AudioLines, Check, FileText, FolderKanban, Github, Inbox, MessagesSquare, Loader2, Mail, MessageCircle, Mic, MicOff, Send, Sparkles, User, Volume2, VolumeX } from 'lucide-react';
import { puedeEscuchar, puedeHablar } from './voz';
import { VerikCara, VerikIcono } from './VerikCara';
import { ENLACES, FRASE, INITIAL_CV_DATA, SOBRE_MI } from '../constants';
import NotebookPage from '../components/NotebookPage';
import { destinoLegible, useAsistente } from './asistente';
import { AccionEnvio, enviarCv, estadoServidor, type EstadoServidor } from '../services/chatService';
import { IA_NOMBRE } from './notificaciones';
import { useDesktop } from './store';

const ProyectosApp = lazy(() => import('./proyectos/ProyectosApp'));
const PresentacionApp = lazy(() => import('./presentacion/PresentacionApp'));
const ChatVivoApp = lazy(() => import('./chatvivo/ChatVivoApp'));

const cargando = <div className="dk-pad">Abriendo…</div>;

const PDF_URL = ENLACES.cvPdf;

const Welcome: React.FC = () => {
  const openApp = useDesktop((s) => s.openApp);
  const c = INITIAL_CV_DATA;
  return (
    <div className="dk-pad dk-welcome">
      <p className="dk-eyebrow">Portafolio</p>
      <h1 className="dk-h1">{c.name}</h1>
      <p className="dk-sub">{FRASE}</p>
      <p className="dk-body">{SOBRE_MI}</p>
      <div className="dk-actions">
        <button className="dk-btn dk-btn-primary" onClick={() => openApp('cv')}>
          <FileText size={15} /> Ver CV
        </button>
        <button className="dk-btn" onClick={() => openApp('recibir-cv')}>
          <Inbox size={15} /> Enviar CV
        </button>
        <button className="dk-btn" onClick={() => openApp('contacto')}>
          <Send size={15} /> Contactar
        </button>
        <button className="dk-btn" onClick={() => openApp('proyectos')}>
          <FolderKanban size={15} /> Ver proyectos
        </button>
        <button className="dk-btn" onClick={() => openApp('asistente')}>
          <VerikIcono size={16} /> Preguntar a {IA_NOMBRE}
        </button>
      </div>
    </div>
  );
};

const CvApp: React.FC = () => (
  <div className="dk-cv">
    <NotebookPage data={INITIAL_CV_DATA} />
  </div>
);

const ContactApp: React.FC = () => {
  const c = INITIAL_CV_DATA;
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(c.contact.email);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* el navegador no dejó copiar: el correo sigue visible */
    }
  };
  return (
    <div className="dk-pad dk-contacto">
      <p className="dk-eyebrow">Contacto</p>
      <h2 className="dk-h2">{c.name}</h2>
      <p className="dk-body">{c.title}. Escríbeme por correo o WhatsApp y te respondo.</p>
      <div className="dk-correo">
        <Mail size={18} />
        <a href={ENLACES.correo}>{c.contact.email}</a>
        <button className="dk-btn dk-btn-sm" onClick={copiar}>{copiado ? 'Copiado' : 'Copiar'}</button>
      </div>
      <div className="dk-actions">
        <button className="dk-btn dk-btn-primary" onClick={() => useDesktop.getState().openApp('chat-vivo')}><MessagesSquare size={15} /> Chat en vivo</button>
        <a className="dk-btn" href={ENLACES.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a>
        <a className="dk-btn" href={ENLACES.github} target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a>
        {ENLACES.linkedin && <a className="dk-btn" href={ENLACES.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
        <button className="dk-btn" onClick={() => useDesktop.getState().openApp('recibir-cv')}><Inbox size={15} /> Enviar CV</button>
      </div>
    </div>
  );
};

// Tarjeta para confirmar el envío del CV que preparó Verik.
const TarjetaEnvio: React.FC<{ i: number }> = ({ i }) => {
  const a = useAsistente((s) => s.mensajes[i]?.accion);
  const { confirmar, cancelar } = useAsistente.getState();
  if (!a) return null;
  if (a.tipo === 'vivo')
    return (
      <div className={'vk-envio vk-envio-' + a.estado} role="group" aria-label="Conectar con Nelver">
        <div className="vk-envio-cab">
          <MessagesSquare size={16} />
          <b>Hablar con Nelver en vivo</b>
        </div>
        <p className="vk-envio-que">Le aviso a su teléfono. Lo que escribas le llega al teléfono y su respuesta aparece aquí.</p>
        {a.estado === 'pendiente' && (
          <div className="vk-envio-btns">
            <button className="dk-btn" onClick={() => cancelar(i)}>Ahora no</button>
            <button className="dk-btn dk-btn-primary" onClick={() => confirmar(i)}><MessagesSquare size={14} /> Conectar</button>
          </div>
        )}
        {a.estado === 'enviando' && <p className="vk-envio-est"><Loader2 size={14} className="vk-gira" /> Avisándole…</p>}
        {a.estado === 'enviado' && <p className="vk-envio-est vk-ok"><Check size={14} /> Conectado</p>}
        {a.estado === 'cancelado' && <p className="vk-envio-est">Sin conectar</p>}
        {a.estado === 'error' && <p className="vk-envio-est vk-err">{a.error}</p>}
      </div>
    );
  const I = a.tipo === 'correo' ? Mail : MessageCircle;
  return (
    <div className={'vk-envio vk-envio-' + a.estado} role="group" aria-label="Confirmar envío del CV">
      <div className="vk-envio-cab">
        <I size={16} />
        <b>{a.tipo === 'correo' ? 'CV por correo' : 'CV por WhatsApp'}</b>
      </div>
      <p className="vk-envio-dest">{destinoLegible(a)}{a.nombre ? ` · ${a.nombre}` : ''}</p>
      <p className="vk-envio-que">{a.tipo === 'correo' ? 'Se envía el CV de Nelver en PDF, adjunto.' : 'Se envía un mensaje con el enlace al CV de Nelver.'}</p>
      {a.estado === 'pendiente' && (
        <div className="vk-envio-btns">
          <button className="dk-btn" onClick={() => cancelar(i)}>Cancelar</button>
          <button className="dk-btn dk-btn-primary" onClick={() => confirmar(i)}><Send size={14} /> Enviar</button>
        </div>
      )}
      {a.estado === 'enviando' && <p className="vk-envio-est"><Loader2 size={14} className="vk-gira" /> Enviando…</p>}
      {a.estado === 'enviado' && <p className="vk-envio-est vk-ok"><Check size={14} /> Enviado</p>}
      {a.estado === 'cancelado' && <p className="vk-envio-est">Cancelado</p>}
      {a.estado === 'error' && (
        <>
          <p className="vk-envio-est vk-err">{a.error}</p>
        </>
      )}
    </div>
  );
};

// Buzón: pedir el CV sin pasar por la IA.
const RecibirCvApp: React.FC = () => {
  const [tipo, setTipo] = useState<'correo' | 'whatsapp'>('correo');
  const [estado, setEstado] = useState<EstadoServidor | null>(null);
  const [modo, setModo] = useState<'automatico' | 'personal'>('automatico');
  useEffect(() => {
    estadoServidor().then(setEstado);
  }, []);
  const personal = !!estado?.whatsappPersonal;
  const [nombre, setNombre] = useState('');
  const [destino, setDestino] = useState('');
  const [trampa, setTrampa] = useState('');
  const [fase, setFase] = useState<'form' | 'confirmar' | 'enviando' | 'listo'>('form');
  const [error, setError] = useState('');
  const openApp = useDesktop((s) => s.openApp);

  const valido = () => {
    if (tipo === 'correo') return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(destino.trim());
    const d = destino.replace(/[^0-9]/g, '');
    return d.length === 8 || (d.length >= 10 && d.length <= 15);
  };
  const accion = (): AccionEnvio => {
    const d = tipo === 'correo' ? destino.trim() : (destino.replace(/[^0-9]/g, '').length === 8 ? '506' : '') + destino.replace(/[^0-9]/g, '');
    return { tipo, destino: d, nombre: nombre.trim() };
  };
  const enviar = async () => {
    if (trampa) return;
    setFase('enviando');
    const r = await enviarCv(accion());
    if (r.ok) {
      setModo(r.modo || 'automatico');
      setFase('listo');
    }
    else {
      setError(r.error || 'No se pudo enviar.');
      setFase('form');
    }
  };

  if (fase === 'listo')
    return (
      <div className="dk-pad vk-buzon">
        <div className="vk-listo"><Check size={28} /></div>
        <h2 className="dk-h2">{modo === 'personal' ? '¡Listo!' : '¡Enviado!'}</h2>
        <p className="dk-body">
          {modo === 'personal'
            ? `Nelver recibió tu solicitud en su teléfono y te enviará el CV ${tipo === 'whatsapp' ? 'por WhatsApp' : 'por correo'} en cuanto pueda.`
            : tipo === 'correo'
              ? `El CV de Nelver va camino a ${destino.trim()}. Si no lo ves, revisa la carpeta de spam.`
              : 'Te llegó un WhatsApp con el enlace al CV de Nelver.'}
        </p>
        <button className="dk-btn" onClick={() => { setFase('form'); setDestino(''); }}>Enviar a otro destino</button>
      </div>
    );

  return (
    <div className="dk-pad vk-buzon">
      <p className="dk-eyebrow">Buzón</p>
      <h2 className="dk-h2">Recibe el CV de Nelver</h2>
      <p className="dk-body">
        {tipo === 'correo' && 'Te llega al momento a tu correo, con el PDF adjunto.'}
        {tipo === 'whatsapp' && (personal ? 'Nelver recibe tu número en su teléfono y te lo envía él mismo desde su WhatsApp.' : 'Te llega un WhatsApp con el enlace al CV.')}
      </p>
      <div className="vk-tipo" role="radiogroup" aria-label="Cómo quieres recibirlo">
        <button role="radio" aria-checked={tipo === 'correo'} className={'vk-tipo-btn' + (tipo === 'correo' ? ' vk-tipo-on' : '')} onClick={() => { setTipo('correo'); setDestino(''); setError(''); setFase('form'); }}><Mail size={15} /> Correo</button>
        <button role="radio" aria-checked={tipo === 'whatsapp'} className={'vk-tipo-btn' + (tipo === 'whatsapp' ? ' vk-tipo-on' : '')} onClick={() => { setTipo('whatsapp'); setDestino(''); setError(''); setFase('form'); }}><MessageCircle size={15} /> WhatsApp</button>

      </div>
      <>
      <label className="vk-campo" htmlFor="vk-nombre">Tu nombre <span>(opcional)</span></label>
      <input id="vk-nombre" className="dk-input" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ana Rodríguez" maxLength={60} />
      <label className="vk-campo" htmlFor="vk-destino">{tipo === 'correo' ? 'Tu correo' : 'Tu WhatsApp, con código de país'}</label>
      <input
        id="vk-destino"
        className="dk-input"
        value={destino}
        onChange={(e) => { setDestino(e.target.value); setError(''); if (fase === 'confirmar') setFase('form'); }}
        placeholder={tipo === 'correo' ? 'ana@empresa.com' : '+506 8888 7777'}
        inputMode={tipo === 'correo' ? 'email' : 'tel'}
        autoComplete={tipo === 'correo' ? 'email' : 'tel'}
      />
      <input className="vk-trampa" tabIndex={-1} autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} aria-hidden="true" />
      {error && (
        <p className="vk-error">
          {error}{' '}
          {/* Para que nadie se quede sin el CV si el envío falla. */}
          <a href={PDF_URL} download="CV-Nelver-Lopez.pdf">Descárgalo aquí</a>.
        </p>
      )}
      {fase === 'confirmar' ? (
        <div className="vk-confirmar">
          <p>{tipo === 'whatsapp' && personal ? <>¿Le pido a Nelver que te envíe el CV a <b>{destinoLegible(accion())}</b>?</> : <>¿Envío el CV a <b>{tipo === 'correo' ? destino.trim() : destinoLegible(accion())}</b>?</>}</p>
          <div className="vk-envio-btns">
            <button className="dk-btn" onClick={() => setFase('form')}>Corregir</button>
            <button className="dk-btn dk-btn-primary" onClick={enviar}><Send size={14} /> Sí, enviar</button>
          </div>
        </div>
      ) : (
        <button
          className="dk-btn dk-btn-primary vk-enviar"
          disabled={fase === 'enviando'}
          onClick={() => (valido() ? setFase('confirmar') : setError(tipo === 'correo' ? 'Escribe un correo válido, por ejemplo ana@empresa.com.' : 'Escribe tu número con código de país, por ejemplo +506 8888 7777.'))}
        >
          {fase === 'enviando' ? <><Loader2 size={14} className="vk-gira" /> Enviando…</> : <><Inbox size={14} /> Recibir CV</>}
        </button>
      )}
      <p className="vk-alt">¿Prefieres conversar? <button onClick={() => openApp('asistente')}>Pídeselo a {IA_NOMBRE}</button> o <button onClick={() => openApp('chat-vivo')}>escríbele a Nelver</button>.</p>
      </>
    </div>
  );
};

const ESTADO_TXT: Record<string, string> = {
  quieta: 'Listo para conversar',
  escuchando: 'Te escucho…',
  pensando: 'Pensando…',
  hablando: 'Hablando…',
};

const AssistantApp: React.FC = () => {
  const messages = useAsistente((s) => s.mensajes);
  const busy = useAsistente((s) => s.pensando);
  const estado = useAsistente((s) => s.estado);
  const parcial = useAsistente((s) => s.parcial);
  const aviso = useAsistente((s) => s.aviso);
  const voz = useAsistente((s) => s.voz);
  const conversacion = useAsistente((s) => s.conversacion);
  const vivo = useAsistente((s) => s.vivo);
  const { enviar, microfono, setVoz, setConversacion, silenciar, terminarVivo } = useAsistente.getState();
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const escucha = puedeEscuchar();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy, parcial]);

  const send = () => {
    if (!input.trim() || busy) return;
    enviar(input);
    setInput('');
  };

  return (
    <div className="dk-chat">
      <div className={'nv-presencia nv-' + estado}>
        <button
          className="nv-orbe"
          onClick={() => (estado === 'hablando' ? silenciar() : escucha ? microfono() : undefined)}
          aria-label={estado === 'hablando' ? `Callar a ${IA_NOMBRE}` : estado === 'escuchando' ? 'Dejar de escuchar' : `Hablarle a ${IA_NOMBRE}`}
        >
          <span className="nv-onda" />
          <span className="nv-onda nv-onda2" />
          <VerikCara size={30} relleno animo={estado === 'hablando' ? 'hablando' : estado === 'escuchando' ? 'escuchando' : 'quieto'} />
        </button>
        <div className="nv-info">
          <b>{IA_NOMBRE}</b>
          <span>{ESTADO_TXT[estado]}</span>
        </div>
        <div className="nv-ctrl">
          {puedeHablar() && (
            <button className={'nv-tog' + (voz ? ' nv-tog-on' : '')} onClick={() => setVoz(!voz)} aria-pressed={voz} title={voz ? `${IA_NOMBRE} lee sus respuestas en voz alta` : `${IA_NOMBRE} solo escribe`}>
              {voz ? <Volume2 size={15} /> : <VolumeX size={15} />} Voz
            </button>
          )}
          {escucha && (
            <button className={'nv-tog' + (conversacion ? ' nv-tog-on' : '')} onClick={() => setConversacion(!conversacion)} aria-pressed={conversacion} title={`Conversar sin tocar: después de responder, ${IA_NOMBRE} vuelve a escuchar`}>
              <AudioLines size={15} /> Conversar
            </button>
          )}
        </div>
      </div>
      {vivo && (
        <div className="vk-vivo" role="status">
          <span className="vk-vivo-punto" aria-hidden="true" />
          <span><b>En vivo con Nelver.</b> Tus mensajes le llegan a su teléfono.</span>
          <button className="dk-btn dk-btn-sm" onClick={terminarVivo}>Volver con {IA_NOMBRE}</button>
        </div>
      )}
      <div className="dk-chat-list">
        {messages.map((m, i) => (
          <React.Fragment key={i}>
            <div className={'dk-msg ' + (m.role === 'user' ? 'dk-msg-user' : m.de === 'nelver' ? 'dk-msg-bot dk-msg-nelver' : 'dk-msg-bot')}>
              {m.role === 'user' ? <User size={14} /> : m.de === 'nelver' ? <span className="vk-nl" aria-label="Nelver">NL</span> : <VerikIcono size={15} />}
              <span>{m.de === 'nelver' && <b className="vk-quien">Nelver</b>}{m.content}</span>
            </div>
            {m.accion && <TarjetaEnvio i={i} />}
          </React.Fragment>
        ))}
        {parcial && <div className="dk-msg dk-msg-user dk-msg-parcial"><Mic size={14} /><span>{parcial}</span></div>}
        {busy && <div className="dk-msg dk-msg-bot"><VerikIcono size={15} /><span>{IA_NOMBRE} está pensando…</span></div>}
        <div ref={endRef} />
      </div>
      {aviso ? <p className="dk-chat-nota dk-chat-aviso">{aviso}</p> : <p className="dk-chat-nota">Puedes seguir viendo el portafolio: si {IA_NOMBRE} responde mientras tanto, te llega una notificación.</p>}
      <form
        className="dk-chat-form"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input
          className="dk-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={vivo ? 'Escríbele a Nelver…' : `Pregúntale a ${IA_NOMBRE}`}
          aria-label={vivo ? 'Mensaje para Nelver' : `Mensaje para ${IA_NOMBRE}`}
        />
        {escucha && (
          <button type="button" className={'dk-btn nv-mic' + (estado === 'escuchando' ? ' nv-mic-on' : '')} onClick={microfono} aria-label={estado === 'escuchando' ? 'Dejar de escuchar' : 'Hablar por voz'}>
            {estado === 'escuchando' ? <MicOff size={15} /> : <Mic size={15} />}
          </button>
        )}
        <button className="dk-btn dk-btn-primary" type="submit" aria-label="Enviar">
          <Send size={15} />
        </button>
      </form>
    </div>
  );
};

export function renderApp(id: string): React.ReactNode {
  // Presentaciones de proyectos (las fijas y las que llegan desde GitHub).
  if (id.startsWith('pres-')) return <Suspense fallback={cargando}><PresentacionApp id={id.slice(5)} /></Suspense>;
  switch (id) {
    case 'proyectos':
      return <Suspense fallback={cargando}><ProyectosApp /></Suspense>;
    case 'chat-vivo':
      return <Suspense fallback={cargando}><ChatVivoApp /></Suspense>;
    case 'bienvenida':
      return <Welcome />;
    case 'cv':
      return <CvApp />;
    case 'contacto':
      return <ContactApp />;
    case 'asistente':
      return <AssistantApp />;
    case 'recibir-cv':
      return <RecibirCvApp />;
    default:
      return <div className="dk-pad">Esta ventana ya no existe.</div>;
  }
}
