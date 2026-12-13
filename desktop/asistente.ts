import { create } from 'zustand';
import { AccionEnvio, ChatMessage, enviarCv, hablarConVerik, vivoEnviar, vivoIniciar, vivoMensajes, type SesionVivo } from '../services/chatService';
import { avisarSiNoSeVe, IA_NOMBRE, useNotificaciones } from './notificaciones';
import { callar, dejarDeEscuchar, escuchar, hablar, puedeHablar } from './voz';

// La conversación vive aquí y no en la ventana: si el visitante cierra o cambia de ventana
// mientras la IA responde, la respuesta llega igual y se avisa con una notificación.

export type EstadoIA = 'quieta' | 'escuchando' | 'pensando' | 'hablando';

export interface Mensaje extends ChatMessage {
  // Mensaje que escribió Nelver desde Telegram (puente en vivo).
  de?: 'nelver';
  accion?: AccionEnvio & { estado: 'pendiente' | 'enviando' | 'enviado' | 'cancelado' | 'error'; error?: string };
}

interface Estado {
  mensajes: Mensaje[];
  pensando: boolean;
  estado: EstadoIA;
  parcial: string;
  aviso: string;
  voz: boolean;
  conversacion: boolean;
  // Puente con Nelver: mientras hay sesión, lo que se escribe le llega por Telegram.
  vivo: SesionVivo | null;
  terminarVivo: () => void;
  enviar: (texto: string) => Promise<void>;
  confirmar: (i: number) => Promise<void>;
  cancelar: (i: number) => void;
  decir: (texto: string) => void;
  // Agrega un mensaje ya escrito de Verik a la conversación (sin usar la IA).
  presentar: (texto: string) => void;
  microfono: () => void;
  setVoz: (v: boolean) => void;
  setConversacion: (v: boolean) => void;
  silenciar: () => void;
}

const guardar = (k: string, v: boolean) => {
  try {
    localStorage.setItem(k, v ? '1' : '0');
  } catch {
    /* sin almacenamiento */
  }
};
const leer = (k: string, def: boolean) => {
  try {
    const v = localStorage.getItem(k);
    return v == null ? def : v === '1';
  } catch {
    return def;
  }
};

export const destinoLegible = (a: AccionEnvio) =>
  a.tipo === 'correo' ? a.destino : '+' + a.destino.replace(/^(\d{3})(\d{4})(\d+)$/, '$1 $2 $3');

// ----- Puente en vivo con Nelver (Telegram) -----
const CLAVE_VIVO = 'nl-verik-vivo';
const leerVivo = (): { sesion: SesionVivo; vistos: string[]; ts: number } | null => {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE_VIVO) || 'null');
    return g && g.sesion && Date.now() - g.ts < 6 * 3600e3 ? g : null;
  } catch {
    return null;
  }
};
const guardarVivo = (sesion: SesionVivo | null, vistos: Set<string>) => {
  try {
    if (sesion) localStorage.setItem(CLAVE_VIVO, JSON.stringify({ sesion, vistos: [...vistos].slice(-300), ts: Date.now() }));
    else localStorage.removeItem(CLAVE_VIVO);
  } catch {
    /* sin almacenamiento */
  }
};
let vistos = new Set<string>();
let reloj: ReturnType<typeof setInterval> | null = null;
let ultimoTotal = 0;
let inicioVivo = 0;
let avisoDemora = false;

// Verik no ve los botones de la pantalla: esta nota le cuenta qué pasó con cada envío que preparó,
// para que no diga que no envió algo que la persona ya confirmó.
function notaDeEnvio(a?: Mensaje['accion']): string {
  if (!a) return '';
  if (a.tipo === 'vivo') {
    const e = a.estado === 'enviado' ? 'la persona aceptó y quedó conectada con Nelver en vivo' : a.estado === 'cancelado' ? 'la persona no quiso conectarse con Nelver' : a.estado === 'error' ? `no se pudo conectar con Nelver${a.error ? ` (${a.error})` : ''}` : 'la conexión con Nelver espera que la persona la acepte en pantalla';
    return `\n[Sistema: ${e}.]`;
  }
  const medio = a.tipo === 'correo' ? `por correo a ${a.destino}` : `por WhatsApp al ${destinoLegible(a)}`;
  const estado =
    a.estado === 'enviado' ? `la persona confirmó en pantalla y el CV se envió correctamente ${medio}`
    : a.estado === 'cancelado' ? `la persona canceló el envío ${medio}`
    : a.estado === 'error' ? `el envío ${medio} falló${a.error ? ` (${a.error})` : ''}`
    : a.estado === 'enviando' ? `el envío ${medio} se está procesando`
    : `el envío ${medio} está esperando que la persona lo confirme en pantalla`;
  return `\n[Sistema: ${estado}.]`;
}

export const useAsistente = create<Estado>((set, get) => ({
  mensajes: [
    {
      role: 'assistant',
      content: `¡Hola! Soy ${IA_NOMBRE}, el asistente de Nelver. Pregúntame por su experiencia o sus proyectos, escribiendo o con el micrófono. Si quieres, también te envío su CV por correo o WhatsApp.`,
    },
  ],
  pensando: false,
  estado: 'quieta',
  parcial: '',
  aviso: '',
  // Callado por defecto: la voz solo se oye si el visitante la activa.
  voz: leer('verik-voz', false) && puedeHablar(),
  conversacion: false,
  vivo: null,

  // Dice algo en voz alta si la voz está activa, y en modo conversación vuelve a escuchar.
  decir: (texto) => {
    if (get().voz) {
      set({ estado: 'hablando' });
      hablar(texto, () => {
        if (get().estado === 'hablando') set({ estado: 'quieta' });
        if (get().conversacion) get().microfono();
      });
    } else if (get().conversacion) {
      get().microfono();
    }
  },

  presentar: (texto) => {
    set((s) => ({ mensajes: [...s.mensajes, { role: 'assistant', content: texto }] }));
    get().decir(texto);
  },

  enviar: async (texto) => {
    const t = texto.trim();
    if (!t || get().pensando) return;
    callar();
    const sesion = get().vivo;
    if (sesion) {
      // En vivo: el mensaje va a Nelver, no a la IA.
      set((s) => ({ mensajes: [...s.mensajes, { role: 'user', content: t }], aviso: '' }));
      try {
        await vivoEnviar(sesion, t);
        await traerDeNelver();
      } catch (e) {
        set({ aviso: (e as Error).message });
      }
      return;
    }
    const historial = [...get().mensajes, { role: 'user' as const, content: t }];
    set({ mensajes: historial, pensando: true, estado: 'pensando', parcial: '', aviso: '' });
    const r = await hablarConVerik(
      historial.map(({ role, content, accion, de }) => ({
        role,
        content: (de === 'nelver' ? `(Nelver escribió en vivo) ${content}` : content) + notaDeEnvio(accion),
      })),
    );
    const msg: Mensaje = { role: 'assistant', content: r.texto };
    if (r.accion) msg.accion = { ...r.accion, estado: 'pendiente' };
    set((s) => ({ mensajes: [...s.mensajes, msg], pensando: false, estado: 'quieta' }));
    avisarSiNoSeVe('asistente', IA_NOMBRE, r.texto);
    get().decir(r.texto);
  },

  confirmar: async (i) => {
    const m = get().mensajes[i];
    if (!m?.accion || m.accion.estado !== 'pendiente') return;
    const cambiar = (cambios: Partial<NonNullable<Mensaje['accion']>>) =>
      set((s) => ({ mensajes: s.mensajes.map((x, j) => (j === i && x.accion ? { ...x, accion: { ...x.accion, ...cambios } } : x)) }));
    cambiar({ estado: 'enviando' });
    if (m.accion.tipo === 'vivo') {
      try {
        // Nelver recibe las últimas líneas de la conversación para entrar con contexto.
        const contexto = get()
          .mensajes.slice(-6)
          .filter((x) => x.content)
          .map((x) => `${x.role === 'user' ? 'Visitante' : IA_NOMBRE}: ${x.content.slice(0, 180)}`)
          .join('\n');
        const sesion = await vivoIniciar(m.accion.nombre || '', { origen: 'verik', motivo: m.accion.motivo, contexto });
        cambiar({ estado: 'enviado' });
        vistos = new Set();
        ultimoTotal = 0;
        inicioVivo = Date.now();
        avisoDemora = false;
        set({ vivo: sesion });
        guardarVivo(sesion, vistos);
        arrancarReloj();
        get().presentar('Listo, ya le avisé a Nelver en su teléfono. Lo que escribas ahora le llega directamente, y su respuesta aparecerá aquí. Cuando quieras volver conmigo, toca «Volver con Verik».');
      } catch (e) {
        cambiar({ estado: 'error', error: (e as Error).message });
      }
      return;
    }
    const r = await enviarCv(m.accion);
    if (r.ok) {
      cambiar({ estado: 'enviado' });
      const texto =
        r.modo === 'personal'
          ? `Listo, Nelver recibió tu solicitud y te enviará su CV ${m.accion.tipo === 'correo' ? 'por correo' : 'por WhatsApp'} en cuanto pueda.`
          : m.accion.tipo === 'correo'
            ? `Listo, envié el CV de Nelver a ${m.accion.destino}. Revisa también la carpeta de spam.`
            : `Listo, te mandé el CV de Nelver por WhatsApp al ${destinoLegible(m.accion)}.`;
      set((s) => ({ mensajes: [...s.mensajes, { role: 'assistant', content: texto }] }));
      useNotificaciones.getState().publicar({ app: 'asistente', titulo: IA_NOMBRE, texto });
      get().decir(texto);
    } else {
      cambiar({ estado: 'error', error: r.error });
    }
  },

  cancelar: (i) =>
    set((s) => ({
      mensajes: s.mensajes.map((x, j) => (j === i && x.accion ? { ...x, accion: { ...x.accion, estado: 'cancelado' } } : x)),
    })),

  microfono: () => {
    if (get().estado === 'escuchando') {
      dejarDeEscuchar();
      return;
    }
    if (get().pensando) return;
    set({ estado: 'escuchando', parcial: '', aviso: '' });
    escuchar({
      onParcial: (p) => set({ parcial: p }),
      onFinal: (f) => {
        set({ parcial: '' });
        get().enviar(f);
      },
      onError: (msg) => set({ aviso: msg, estado: 'quieta', parcial: '', conversacion: false }),
      onFin: () => {
        if (get().estado === 'escuchando') set({ estado: 'quieta' });
      },
    });
  },

  terminarVivo: () => {
    if (reloj) clearInterval(reloj);
    reloj = null;
    guardarVivo(null, vistos);
    set({ vivo: null });
    get().presentar('Volviste conmigo. Si quieres, te vuelvo a conectar con Nelver cuando lo necesites.');
  },

  setVoz: (v) => {
    guardar('verik-voz', v);
    if (!v) callar();
    set((s) => ({ voz: v, estado: !v && s.estado === 'hablando' ? 'quieta' : s.estado }));
  },
  setConversacion: (v) => {
    set({ conversacion: v });
    if (v && get().estado === 'quieta') get().microfono();
    if (!v) dejarDeEscuchar();
  },
  silenciar: () => {
    callar();
    dejarDeEscuchar();
    set({ estado: 'quieta', conversacion: false });
  },
}));

// Trae lo nuevo que escribió Nelver y lo agrega a la conversación de Verik.
async function traerDeNelver() {
  const sesion = useAsistente.getState().vivo;
  if (!sesion) return;
  try {
    let r = await vivoMensajes(sesion, ultimoTotal);
    if (r.total < ultimoTotal) r = await vivoMensajes(sesion, 0);
    ultimoTotal = r.total;
    const nuevos = r.mensajes.filter((m) => m.de === 'nelver' && !vistos.has(m.uid || `${m.ts}|${m.texto}`));
    r.mensajes.forEach((m) => vistos.add(m.uid || `${m.ts}|${m.texto}`));
    guardarVivo(sesion, vistos);
    if (nuevos.length) {
      useAsistente.setState((s) => ({ mensajes: [...s.mensajes, ...nuevos.map((m) => ({ role: 'assistant' as const, content: m.texto, de: 'nelver' as const }))] }));
      avisarSiNoSeVe('asistente', 'Nelver te respondió', nuevos[nuevos.length - 1].texto);
      avisoDemora = true;
    } else if (!avisoDemora && Date.now() - inicioVivo > 3 * 60e3) {
      avisoDemora = true;
      useAsistente.getState().presentar('Nelver puede tardar un poco en responder. Puedes dejar tu mensaje aquí, o pedirme su CV mientras tanto.');
    }
  } catch (e) {
    if ((e as { status?: number }).status === 404) useAsistente.getState().terminarVivo();
  }
}
function arrancarReloj() {
  if (reloj) clearInterval(reloj);
  reloj = setInterval(() => {
    if (document.visibilityState === 'visible') traerDeNelver();
  }, 2500);
}

// Si la página se recarga con una conversación en vivo abierta, se retoma.
const guardadoVivo = leerVivo();
if (guardadoVivo) {
  const sesion = guardadoVivo.sesion;
  inicioVivo = Date.now();
  avisoDemora = true;
  useAsistente.setState({ vivo: sesion });
  // Se reconstruye el hilo con Nelver (lo de los dos lados) y se sigue escuchando.
  vivoMensajes(sesion, 0)
    .then((r) => {
      vistos = new Set(r.mensajes.map((m) => m.uid || `${m.ts}|${m.texto}`));
      ultimoTotal = r.total;
      useAsistente.setState((s) => ({
        mensajes: [
          ...s.mensajes,
          { role: 'assistant', content: 'Sigues conectado con Nelver. Esto es lo que llevaban:' },
          ...r.mensajes.map((m) => (m.de === 'nelver' ? { role: 'assistant' as const, content: m.texto, de: 'nelver' as const } : { role: 'user' as const, content: m.texto })),
        ],
      }));
    })
    .catch(() => undefined)
    .finally(arrancarReloj);
}
