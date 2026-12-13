export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AccionEnvio {
  tipo: 'correo' | 'whatsapp' | 'vivo';
  motivo?: string;
  destino: string;
  nombre?: string;
}

export interface RespuestaVerik {
  texto: string;
  accion: AccionEnvio | null;
}

// Verik corre en el servidor del sitio (/api/verik), que llama a Claude con la clave guardada en el servidor.
export async function hablarConVerik(historial: ChatMessage[]): Promise<RespuestaVerik> {
  try {
    const r = await fetch('/api/verik', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensajes: historial }),
    });
    if (r.status === 503) return { texto: 'Todavía me están configurando. Mientras tanto, puedes escribirle a Nelver desde Contacto.', accion: null };
    if (r.status === 429) return { texto: 'Me hiciste muchas preguntas seguidas. Dame un momento y seguimos.', accion: null };
    if (!r.ok) throw new Error(String(r.status));
    const data = (await r.json()) as RespuestaVerik;
    return { texto: data.texto || '…', accion: data.accion ?? null };
  } catch {
    return { texto: 'No pude conectarme en este momento. Intenta de nuevo en un rato, o escríbele a Nelver desde Contacto.', accion: null };
  }
}

// Envía el CV de Nelver cuando el visitante lo confirma.
export async function enviarCv(a: AccionEnvio): Promise<{ ok: boolean; modo?: 'automatico' | 'personal'; error?: string }> {
  try {
    const r = await fetch('/api/enviar-cv', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo: a.tipo, destino: a.destino, nombre: a.nombre ?? '' }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, error: data.error || 'No se pudo enviar ahora. Intenta más tarde.' };
    return { ok: true, modo: data.modo };
  } catch {
    return { ok: false, error: 'No se pudo enviar ahora. Revisa tu conexión e intenta de nuevo.' };
  }
}

// Qué tiene configurado el servidor. Se pide una sola vez por visita.
export interface EstadoServidor {
  ia: boolean;
  correo: boolean;
  whatsapp: boolean;
  whatsappPersonal: boolean;
  telegram: boolean;
}
let estadoPendiente: Promise<EstadoServidor> | null = null;
export function estadoServidor(): Promise<EstadoServidor> {
  estadoPendiente ??= fetch('/api/verik/estado')
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .catch(() => ({ ia: false, correo: false, whatsapp: false, whatsappPersonal: false, telegram: false }));
  return estadoPendiente;
}

// ---------- Chat en vivo con Nelver (le llega a su Telegram) ----------
export interface MensajeVivo {
  n: number;
  uid?: string;
  de: 'visitante' | 'nelver';
  texto: string;
  ts: number;
}
export interface SesionVivo {
  id: string;
  token: string;
  nombre: string;
}
async function pedir<T>(url: string, cuerpo?: unknown): Promise<T> {
  const r = await fetch(url, cuerpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) } : { cache: 'no-store' });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || 'No se pudo conectar.'), { status: r.status });
  return data as T;
}
export const vivoIniciar = (nombre: string, extra?: { origen?: 'verik'; motivo?: string; contexto?: string }) =>
  pedir<SesionVivo>('/api/vivo/iniciar', { nombre, ...extra });
export const vivoEnviar = (s: SesionVivo, texto: string) =>
  pedir<{ ok: boolean }>('/api/vivo/mensaje', { id: s.id, token: s.token, nombre: s.nombre, texto });
export const vivoMensajes = (s: SesionVivo, desde: number) =>
  pedir<{ mensajes: MensajeVivo[]; total: number }>(
    `/api/vivo/mensajes?id=${encodeURIComponent(s.id)}&token=${encodeURIComponent(s.token)}&nombre=${encodeURIComponent(s.nombre)}&desde=${desde}`,
  );
