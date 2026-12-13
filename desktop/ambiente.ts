import { useEffect } from 'react';
import { useDesktop } from './store';
import { fiestaParaFecha, partForTime, type Clima, type Sol } from './season';

// Mantiene el fondo al día con Costa Rica: la hora se revisa cada minuto y el clima de Alajuela cada 10 minutos.

interface RespuestaClima {
  lugar: string;
  clima: Clima;
  temperatura: number | null;
  salida: number | null;
  puesta: number | null;
}

// Salida y puesta del sol en Alajuela (minutos en hora de Costa Rica).
let sol: Sol | undefined;

async function traerClima() {
  try {
    const r = await fetch('/api/clima', { cache: 'no-store' });
    if (!r.ok) return;
    const c = (await r.json()) as RespuestaClima;
    if (c.salida != null && c.puesta != null) sol = { salida: c.salida, puesta: c.puesta };
    useDesktop.getState().setAuto({ clima: c.clima, part: partForTime(new Date(), sol) }, { lugar: c.lugar, temperatura: c.temperatura });
  } catch {
    /* sin clima: se queda el de la época */
  }
}

function revisarHora() {
  const ahora = new Date();
  useDesktop.getState().setAuto({ part: partForTime(ahora, sol), fiesta: fiestaParaFecha(ahora) });
}

export function useAmbiente() {
  useEffect(() => {
    traerClima();
    const reloj = setInterval(revisarHora, 60e3);
    const clima = setInterval(traerClima, 10 * 60e3);
    return () => {
      clearInterval(reloj);
      clearInterval(clima);
    };
  }, []);
}
