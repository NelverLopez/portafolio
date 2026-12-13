import express from 'express';

// Clima real de Alajuela (Open-Meteo, sin llave). Se guarda 10 minutos para no consultar en cada visita.
const LUGAR = { nombre: 'Alajuela', lat: 10.0163, lon: -84.2116 };
const DURA_MS = 10 * 60e3;
let cache = { ts: 0, datos: null };

// Códigos WMO → lo que dibuja el fondo.
function climaDeCodigo(c) {
  if (c >= 95) return 'tormenta';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'lluvia';
  if (c >= 2) return 'nublado';
  return 'despejado';
}
const minutos = (iso) => {
  const m = /T(\d{2}):(\d{2})/.exec(iso || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

async function consultar() {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LUGAR.lat}&longitude=${LUGAR.lon}` +
    '&current=temperature_2m,weather_code&daily=sunrise,sunset&timezone=America%2FCosta_Rica&forecast_days=1';
  const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('Open-Meteo ' + r.status);
  const j = await r.json();
  return {
    lugar: LUGAR.nombre,
    clima: climaDeCodigo(Number(j.current?.weather_code ?? 0)),
    codigo: j.current?.weather_code ?? null,
    temperatura: typeof j.current?.temperature_2m === 'number' ? Math.round(j.current.temperature_2m) : null,
    salida: minutos(j.daily?.sunrise?.[0]),
    puesta: minutos(j.daily?.sunset?.[0]),
  };
}

export function rutasClima() {
  const r = express.Router();
  r.get('/clima', async (req, res) => {
    if (!cache.datos || Date.now() - cache.ts > DURA_MS) {
      try {
        cache = { ts: Date.now(), datos: await consultar() };
      } catch (e) {
        console.error('[clima]', e.message);
        if (!cache.datos) return res.status(503).json({ error: 'Sin datos del clima.' });
      }
    }
    res.set('cache-control', 'public, max-age=300').json(cache.datos);
  });
  return r;
}
