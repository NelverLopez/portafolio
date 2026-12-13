// Ambiente del fondo: tres cosas independientes que se combinan.
// Todo sigue a Costa Rica, sin importar desde dónde se visite: la hora, el sol, el clima y las fechas.
//  - Momento del día: según la hora de Costa Rica (y la salida y puesta del sol de Alajuela).
//  - Clima: el tiempo real en Alajuela, donde vive Nelver (lo trae el servidor).
//  - Fecha especial: Navidad, Año Nuevo, Halloween, Independencia, San Valentín.
// Se pueden probar con ?hora=noche&clima=lluvia&fiesta=halloween

export type DayPart = 'amanecer' | 'dia' | 'atardecer' | 'noche';
export type Clima = 'despejado' | 'nublado' | 'lluvia' | 'tormenta';
export type Fiesta = 'ninguna' | 'navidad' | 'anionuevo' | 'halloween' | 'independencia' | 'sanvalentin';

export const PART_LABEL: Record<DayPart, string> = {
  amanecer: 'Amanecer',
  dia: 'Día',
  atardecer: 'Atardecer',
  noche: 'Noche',
};
export const CLIMA_LABEL: Record<Clima, string> = {
  despejado: 'Despejado',
  nublado: 'Nublado',
  lluvia: 'Lluvia',
  tormenta: 'Tormenta',
};
export const FIESTA_LABEL: Record<Fiesta, string> = {
  ninguna: 'Ninguna',
  navidad: 'Navidad',
  anionuevo: 'Año Nuevo',
  halloween: 'Halloween',
  independencia: 'Independencia',
  sanvalentin: 'San Valentín',
};

// Fecha y hora en Costa Rica, aunque el visitante esté en otro país.
export function horaCR(d: Date) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Costa_Rica',
    hour12: false,
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(d);
  const v = (t: string) => Number(partes.find((p) => p.type === t)?.value ?? 0);
  return { mes: v('month'), dia: v('day'), h: v('hour') % 24, min: v('minute') };
}

export function fiestaParaFecha(d: Date): Fiesta {
  const { mes: m, dia } = horaCR(d);
  if ((m === 12 && dia === 31) || (m === 1 && dia === 1)) return 'anionuevo';
  if (m === 12 || (m === 1 && dia <= 6)) return 'navidad';
  if ((m === 10 && dia >= 20) || (m === 11 && dia <= 1)) return 'halloween';
  if (m === 9 && dia >= 10 && dia <= 15) return 'independencia';
  if (m === 2 && (dia === 13 || dia === 14)) return 'sanvalentin';
  return 'ninguna';
}

// Mientras llega el clima real: época lluviosa (mayo a noviembre) nublada, época seca despejada.
export function climaPorEpoca(d: Date): Clima {
  const m = horaCR(d).mes;
  return m >= 5 && m <= 11 ? 'nublado' : 'despejado';
}

export interface Sol {
  salida: number; // minutos desde medianoche
  puesta: number;
}
const SOL_CR: Sol = { salida: 5 * 60 + 40, puesta: 17 * 60 + 35 };

export function partForTime(d: Date, sol: Sol = SOL_CR): DayPart {
  const { h, min: minuto } = horaCR(d);
  const min = h * 60 + minuto;
  if (min >= sol.salida - 30 && min < sol.salida + 60) return 'amanecer';
  if (min >= sol.salida + 60 && min < sol.puesta - 60) return 'dia';
  if (min >= sol.puesta - 60 && min < sol.puesta + 30) return 'atardecer';
  return 'noche';
}

// Colores del cielo [arriba, abajo].
const CIELO: Record<'claro' | 'nublado' | 'lluvia' | 'tormenta', Record<DayPart, [string, string]>> = {
  claro: {
    amanecer: ['#5b7fb0', '#f2b98a'],
    dia: ['#2f7fd1', '#a9d4f5'],
    atardecer: ['#3b5a96', '#f08a52'],
    noche: ['#08122a', '#1b2f57'],
  },
  nublado: {
    amanecer: ['#55657e', '#cfae98'],
    dia: ['#6e86a3', '#b9c7d6'],
    atardecer: ['#4a5470', '#c08a72'],
    noche: ['#111a2a', '#28384f'],
  },
  lluvia: {
    amanecer: ['#3e4b60', '#9c8a80'],
    dia: ['#4d5b6c', '#8796a8'],
    atardecer: ['#343c52', '#8f6a60'],
    noche: ['#0b121e', '#1f2c3e'],
  },
  tormenta: {
    amanecer: ['#2f3949', '#6f6763'],
    dia: ['#38434f', '#68778a'],
    atardecer: ['#272d3e', '#664c48'],
    noche: ['#070c15', '#161f2d'],
  },
};

export function skyColors(part: DayPart, clima: Clima, fiesta: Fiesta): [string, string] {
  if (fiesta === 'halloween' && (part === 'noche' || part === 'atardecer')) {
    return part === 'noche' ? ['#120b1f', '#2a1438'] : ['#2b1b3a', '#d4682a'];
  }
  if (fiesta === 'navidad' && part === 'noche' && clima !== 'tormenta') return ['#0b1530', '#1c3a63'];
  return CIELO[clima === 'despejado' ? 'claro' : clima][part];
}

export const lloviendo = (c: Clima) => c === 'lluvia' || c === 'tormenta';

// Lo que se pide por la dirección manda sobre lo automático (para probar).
export function moodDeUrl(): Partial<{ part: DayPart; clima: Clima; fiesta: Fiesta }> {
  const r: Partial<{ part: DayPart; clima: Clima; fiesta: Fiesta }> = {};
  try {
    const q = new URLSearchParams(window.location.search);
    const h = q.get('hora') as DayPart | null;
    const c = q.get('clima') as Clima | null;
    const f = q.get('fiesta') as Fiesta | null;
    const t = q.get('tema');
    if (h && h in PART_LABEL) r.part = h;
    if (c && c in CLIMA_LABEL) r.clima = c;
    if (f && f in FIESTA_LABEL) r.fiesta = f;
    // Compatibilidad con los enlaces viejos (?tema=lluvia, ?tema=navidad…)
    if (t === 'lluvia') r.clima ??= 'lluvia';
    if (t === 'seca') r.clima ??= 'despejado';
    if (t === 'navidad' || t === 'halloween') r.fiesta ??= t;
  } catch {
    /* sin parámetros */
  }
  return r;
}
