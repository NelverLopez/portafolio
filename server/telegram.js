import crypto from 'crypto';
import express from 'express';
import fs from 'fs/promises';
import { CORREO_NELVER, enviarCorreo, env, rutaPdf, rutaPdfSubido, sitio, urlPdf } from './correo.js';

// Bot de Telegram del portafolio:
//  - Le avisa a Nelver cuando alguien recibe o pide el CV, con botones para actuar de un toque.
//  - Chat en vivo: lo que el visitante escribe en la página le llega a Nelver; él responde con «Responder»
//    en Telegram y la respuesta aparece en la página.
//  - El bot es privado: solo atiende a Nelver (a cualquier otra persona no le responde).
//
// Variables de entorno (en Dokploy, no en el repo):
//   TELEGRAM_BOT_TOKEN   token que da @BotFather
//   TELEGRAM_CHAT_ID     chat de Nelver donde llegan los avisos (o TELEGRAM_ADMIN_ID; el bot lo dice con /miid)
//
// Para cambiar el CV, Nelver le manda el PDF al bot: queda fijado en su chat y el servidor lo vuelve a
// descargar de ahí al arrancar, así sobrevive a los despliegues sin guardar nada en el servidor.
//
// Todo se guarda en memoria: un reinicio cierra los chats abiertos, lo que es aceptable para un portafolio.

const token = () => env('TELEGRAM_BOT_TOKEN');
// Chat donde Nelver recibe los avisos. Acepta TELEGRAM_CHAT_ID, el nombre que ya usa en otros proyectos.
const admin = () => env('TELEGRAM_CHAT_ID') || env('TELEGRAM_ADMIN_ID');
// Vale tanto si el chat es privado (su ID) como si es un grupo (ID del grupo).
const esDeNelver = (chatId, userId) => !!admin() && (String(chatId) === admin() || String(userId) === admin());
export const telegramActivo = () => !!(token() && admin());
let usuarioBot = '';
export const botUsuario = () => usuarioBot;
// Clave del webhook derivada del token, para no pedir otra variable.
const secreto = () => crypto.createHash('sha256').update('webhook:' + token()).digest('hex').slice(0, 48);

export const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function api(metodo, cuerpo) {
  const r = await fetch(`https://api.telegram.org/bot${token()}/${metodo}`, {
    method: 'POST',
    headers: cuerpo instanceof FormData ? undefined : { 'content-type': 'application/json' },
    body: cuerpo instanceof FormData ? cuerpo : JSON.stringify(cuerpo ?? {}),
  });
  const data = await r.json().catch(() => ({}));
  if (!data.ok) throw new Error(`Telegram ${metodo}: ${data.description || r.status}`);
  return data.result;
}

const enviarTexto = (chat_id, text, botones, extra = {}) =>
  api('sendMessage', {
    chat_id,
    text,
    parse_mode: 'HTML',
    link_preview_options: { is_disabled: true },
    ...(botones ? { reply_markup: { inline_keyboard: botones } } : {}),
    ...extra,
  });

// Mensajes de Nelver que se pueden responder: id del mensaje en Telegram → a quién va la respuesta.
const destinos = new Map();
const recordar = (idMensaje, destino) => {
  destinos.set(idMensaje, destino);
  if (destinos.size > 3000) destinos.delete(destinos.keys().next().value);
};

// Avisa a Nelver. Nunca rompe el flujo del visitante si Telegram falla.
export async function avisar(texto, botones, destino) {
  if (!telegramActivo()) return null;
  try {
    const m = await enviarTexto(admin(), texto, botones);
    if (destino) recordar(m.message_id, destino);
    return m;
  } catch (e) {
    console.error('[telegram] aviso', e.message);
    return null;
  }
}

// El visitante pidió que Nelver le envíe el CV personalmente por WhatsApp.
export async function pedirEnvioPersonal(telefono, nombre) {
  const quien = nombre ? esc(nombre) : 'Alguien';
  const saludo = `Hola${nombre ? ' ' + nombre : ''}, soy Nelver López. Me pediste mi CV desde ${sitio()}, aquí te lo comparto: ${urlPdf()}`;
  const m = await avisar(
    `📱 <b>${quien}</b> quiere tu CV por WhatsApp\nNúmero: <code>+${esc(telefono)}</code>\n\nToca el botón: se abre tu WhatsApp con el mensaje y el enlace al CV listos.`,
    [[{ text: 'Abrir WhatsApp', url: `https://wa.me/${telefono}?text=${encodeURIComponent(saludo)}` }]],
  );
  if (!m) throw new Error('No se pudo avisar a Nelver.');
}

// ---------- CV por Telegram ----------
let idArchivoCv = '';
async function enviarCvPorTelegram(chat_id) {
  const caption = `CV de Nelver López Granados, Ingeniero en Sistemas.\nSus proyectos funcionando: ${sitio()}\nCorreo: ${CORREO_NELVER}`;
  if (idArchivoCv) {
    await api('sendDocument', { chat_id, document: idArchivoCv, caption });
    return;
  }
  const fd = new FormData();
  fd.append('chat_id', String(chat_id));
  fd.append('caption', caption);
  fd.append('document', new Blob([await fs.readFile(rutaPdf())], { type: 'application/pdf' }), 'CV-Nelver-Lopez.pdf');
  const m = await api('sendDocument', fd);
  idArchivoCv = m.document?.file_id || '';
}

// ---------- CV actualizado desde Telegram ----------
async function descargarPdf(documento) {
  if (!documento || documento.mime_type !== 'application/pdf') throw new Error('Mándame el CV en PDF.');
  if (documento.file_size > 10 * 1024 * 1024) throw new Error('El PDF pesa más de 10 MB.');
  const archivo = await api('getFile', { file_id: documento.file_id });
  const r = await fetch(`https://api.telegram.org/file/bot${token()}/${archivo.file_path}`);
  const datos = Buffer.from(await r.arrayBuffer());
  if (!r.ok || datos.subarray(0, 5).toString() !== '%PDF-') throw new Error('No pude leer ese PDF.');
  await fs.writeFile(rutaPdfSubido + '.tmp', datos);
  await fs.rename(rutaPdfSubido + '.tmp', rutaPdfSubido);
  idArchivoCv = documento.file_id;
  return datos.length;
}

// Al arrancar recupera el último CV que Nelver fijó en su chat con el bot.
async function recuperarCvFijado() {
  if (!admin()) return;
  try {
    const chat = await api('getChat', { chat_id: admin() });
    const doc = chat.pinned_message?.document;
    if (doc?.mime_type === 'application/pdf') {
      await descargarPdf(doc);
      console.log('[telegram] CV recuperado del mensaje fijado');
    }
  } catch (e) {
    console.error('[telegram] no se recuperó el CV fijado:', e.message);
  }
}

// ---------- Chat en vivo ----------
const chats = new Map();
const HORAS_CHAT = 6;
function limpiarChats() {
  const limite = Date.now() - HORAS_CHAT * 3600e3;
  for (const [id, c] of chats) if (c.ultimo < limite) chats.delete(id);
}
const ID_VALIDO = /^[0-9a-f]{6}$/;
const TOKEN_VALIDO = /^[A-Za-z0-9_-]{24}$/;
const iguales = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
// Busca la conversación. Si el servidor se reinició (los chats viven en memoria), la recupera con el
// mismo id y token que guarda el navegador del visitante, para que el hilo no se corte.
function obtenerChat(id, tk, nombre) {
  id = String(id || '');
  if (!ID_VALIDO.test(id) || typeof tk !== 'string' || !TOKEN_VALIDO.test(tk)) return null;
  let c = chats.get(id);
  if (c && c.token) return iguales(c.token, tk) ? c : null;
  if (!c) {
    limpiarChats();
    if (chats.size > 500) return null;
    c = { id, token: '', nombre: 'Visitante', mensajes: [], ultimo: Date.now() };
    chats.set(id, c);
  }
  // Chat recuperado (o creado por una respuesta de Nelver mientras no existía): lo toma quien tenga el token.
  c.token = tk;
  const n = String(nombre || '').replace(/[^\p{L}\p{M} .'-]/gu, '').trim().slice(0, 60);
  if (n) c.nombre = n;
  return c;
}
function agregar(c, de, texto) {
  c.mensajes.push({ n: c.mensajes.length + 1, uid: crypto.randomBytes(5).toString('hex'), de, texto, ts: Date.now() });
  if (c.mensajes.length > 200) c.mensajes.splice(0, c.mensajes.length - 200);
  c.ultimo = Date.now();
}

// ---------- Webhook ----------
function destinoDesdeTexto(t) {
  const web = t.match(/#([0-9a-f]{6})\b/);
  if (web) return { tipo: 'web', id: web[1] };
  const tg = t.match(/\(tg (-?\d+)\)/);
  if (tg) return { tipo: 'tg', id: Number(tg[1]) };
  return null;
}
const nombreDe = (u) => [u?.first_name, u?.last_name].filter(Boolean).join(' ') || 'Alguien';
const avisadoTg = new Map();

async function alMensaje(m) {
  const texto = (m.text || '').trim();
  const desdeAdmin = esDeNelver(m.chat?.id, m.from?.id);

  if (texto === '/miid') return enviarTexto(m.chat.id, `Tu ID de Telegram es <code>${m.from.id}</code> y el de este chat es <code>${m.chat.id}</code>.`);

  if (desdeAdmin) {
    if (m.document) {
      try {
        const bytes = await descargarPdf(m.document);
        await api('pinChatMessage', { chat_id: m.chat.id, message_id: m.message_id, disable_notification: true }).catch(() => {});
        return enviarTexto(m.chat.id, `✅ CV actualizado (${Math.round(bytes / 1024)} KB). Desde ahora es el que se descarga en el sitio y el que se envía por correo y Telegram.\nUsa /cv para ver cuál está activo.`);
      } catch (e) {
        return enviarTexto(m.chat.id, `⚠️ ${esc(e.message)}`);
      }
    }
    if (texto === '/cv') return enviarCvPorTelegram(m.chat.id);
    if (texto.startsWith('/start')) return enviarTexto(m.chat.id, '✅ Listo. Aquí te llegan los avisos del portafolio.\nPara contestar a un visitante, responde a su mensaje (deslízalo o toca «Responder»).\nPara cambiar tu CV, mándame el PDF nuevo. /cv te muestra el que está activo.');
    // Si el servidor se reinició y ya no recuerda el mensaje, el destino se lee del propio texto del aviso.
    const citado = m.reply_to_message;
    const destino = citado && (destinos.get(citado.message_id) || destinoDesdeTexto(citado.text || ''));
    if (!destino) return enviarTexto(m.chat.id, 'Para contestarle a alguien, responde directamente a su mensaje (deslízalo o toca «Responder»).');
    if (!texto) return enviarTexto(m.chat.id, 'Por ahora solo puedo entregar texto.');
    if (destino.tipo === 'web') {
      let c = chats.get(destino.id);
      if (!c) {
        // El visitante la recupera la próxima vez que su página pregunte por mensajes.
        c = { id: destino.id, token: '', nombre: 'Visitante', mensajes: [], ultimo: Date.now() };
        chats.set(destino.id, c);
      }
      agregar(c, 'nelver', texto.slice(0, 2000));
    } else {
      await enviarTexto(destino.id, `<b>Nelver:</b> ${esc(texto)}`);
    }
    return api('setMessageReaction', { chat_id: m.chat.id, message_id: m.message_id, reaction: [{ type: 'emoji', emoji: '👍' }] }).catch(() => {});
  }

  // El bot es privado de Nelver: a cualquier otra persona no le responde nada.
}

async function alBoton(q) {
  if (!esDeNelver(q.message?.chat?.id, q.from?.id)) return api('answerCallbackQuery', { callback_query_id: q.id });
  if (q.data === 'cv') {
    // Los datos van en el texto del aviso: así el botón sigue sirviendo aunque el servidor se reinicie.
    const texto = q.message?.text || '';
    const correo = texto.match(/Correo: (\S+@\S+)/)?.[1];
    const nombre = texto.match(/^📩 (.+?) quiere/)?.[1];
    if (!correo) return api('answerCallbackQuery', { callback_query_id: q.id, text: 'No encontré el correo en el aviso.' });
    try {
      await enviarCorreo(correo, nombre && nombre !== 'Alguien' ? nombre : '');
      await api('answerCallbackQuery', { callback_query_id: q.id, text: 'CV enviado ✅' });
      await api('editMessageText', {
        chat_id: q.message.chat.id,
        message_id: q.message.message_id,
        text: `${esc(texto)}\n\n✅ CV enviado a ${esc(correo)}`,
        parse_mode: 'HTML',
      });
    } catch (e) {
      await api('answerCallbackQuery', { callback_query_id: q.id, text: 'No se pudo enviar: ' + e.message.slice(0, 150), show_alert: true });
    }
  }
}

function limitador(ventanaMs, max) {
  const mapa = new Map();
  return (req, res, next) => {
    const ip = req.ip || 'x';
    const lista = (mapa.get(ip) || []).filter((t) => Date.now() - t < ventanaMs);
    if (lista.length >= max) return res.status(429).json({ error: 'Vas muy rápido. Espera un momento.' });
    lista.push(Date.now());
    mapa.set(ip, lista);
    if (mapa.size > 5000) mapa.clear();
    next();
  };
}

export function rutasTelegram() {
  const r = express.Router();
  r.use(express.json({ limit: '40kb' }));

  r.post('/telegram/webhook', (req, res) => {
    if (!token() || req.get('x-telegram-bot-api-secret-token') !== secreto()) return res.sendStatus(401);
    res.sendStatus(200); // Telegram no espera: se responde ya y se procesa después.
    const u = req.body || {};
    const tarea = u.message ? alMensaje(u.message) : u.callback_query ? alBoton(u.callback_query) : null;
    tarea?.catch((e) => console.error('[telegram]', e.message));
  });

  // Chat en vivo con Nelver.
  r.get('/vivo/estado', (req, res) => res.json({ disponible: telegramActivo() }));

  r.post('/vivo/iniciar', limitador(60 * 60e3, 6), async (req, res) => {
    if (!telegramActivo()) return res.status(503).json({ error: 'El chat en vivo no está disponible ahora.' });
    limpiarChats();
    if (chats.size > 500) return res.status(503).json({ error: 'Hay muchas conversaciones abiertas. Intenta en un rato.' });
    const nombre = String(req.body?.nombre || '').replace(/[^\p{L}\p{M} .'-]/gu, '').trim().slice(0, 60);
    const id = crypto.randomBytes(3).toString('hex');
    const c = { id, token: crypto.randomBytes(18).toString('base64url'), nombre: nombre || 'Visitante', mensajes: [], ultimo: Date.now() };
    chats.set(id, c);
    // Si viene desde Verik, Nelver recibe de qué venía hablando la persona.
    const motivo = String(req.body?.motivo || '').trim().slice(0, 200);
    const contexto = String(req.body?.contexto || '').trim().slice(0, 1200);
    const desdeVerik = req.body?.origen === 'verik';
    const m = await avisar(
      `💬 <b>${esc(c.nombre)}</b> ${desdeVerik ? 'pidió hablar contigo desde Verik' : 'abrió el chat en vivo'} (#${id}).` +
        (motivo ? `\nQuiere hablar de: ${esc(motivo)}` : '') +
        (contexto ? `\n\n<i>Lo último que habló con Verik:</i>\n${esc(contexto)}` : '') +
        `\n\nResponde a sus mensajes para contestarle en la página.`,
      null,
      { tipo: 'web', id },
    );
    if (!m) {
      chats.delete(id);
      return res.status(502).json({ error: 'No pude avisarle a Nelver. Intenta más tarde.' });
    }
    res.json({ id, token: c.token, nombre: c.nombre });
  });

  r.post('/vivo/mensaje', limitador(10 * 60e3, 40), async (req, res) => {
    const c = obtenerChat(req.body?.id, req.body?.token, req.body?.nombre);
    if (!c) return res.status(404).json({ error: 'La conversación terminó. Abre una nueva.' });
    const texto = String(req.body?.texto || '').trim().slice(0, 1500);
    if (!texto) return res.status(400).json({ error: 'Mensaje vacío.' });
    agregar(c, 'visitante', texto);
    await avisar(`💬 <b>${esc(c.nombre)}</b> · #${c.id}\n${esc(texto)}`, null, { tipo: 'web', id: c.id });
    res.json({ ok: true, n: c.mensajes.length });
  });

  r.get('/vivo/mensajes', (req, res) => {
    const c = obtenerChat(req.query.id, req.query.token, req.query.nombre);
    if (!c) return res.status(404).json({ error: 'La conversación terminó.' });
    const desde = Number(req.query.desde) || 0;
    // total permite al navegador notar que el servidor se reinició y volver a pedir desde el principio.
    res.set('cache-control', 'no-store').json({ mensajes: c.mensajes.filter((m) => m.n > desde), total: c.mensajes.length });
  });

  return r;
}

// Registra el webhook al arrancar: Telegram envía cada mensaje a nelverlopez.com/api/telegram/webhook.
export async function iniciarTelegram() {
  if (!token()) return;
  try {
    const yo = await api('getMe');
    usuarioBot = yo.username || '';
    const url = `${sitio()}/api/telegram/webhook`;
    if (!url.startsWith('https://')) return console.log('[telegram] SITIO_URL sin https: no se registra el webhook');
    await api('setWebhook', { url, secret_token: secreto(), allowed_updates: ['message', 'callback_query'], drop_pending_updates: false });
    console.log(`[telegram] @${usuarioBot} listo${admin() ? '' : ' (falta TELEGRAM_CHAT_ID: escríbele /miid al bot)'}`);
    await recuperarCvFijado();
  } catch (e) {
    console.error('[telegram] no se pudo iniciar:', e.message);
  }
}

