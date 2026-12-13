import { create } from 'zustand';
import { callar, hablar, puedeHablar } from './voz';
import { useAsistente } from './asistente';

// Verik como guía: saluda al entrar y narra las presentaciones de los proyectos con guiones ya escritos.
// No usa la IA: la narración es texto fijo y la voz es la del navegador, así funciona sin llaves.

const CLAVE_SALUDO = 'nl-saludo-visto';

const saludoYaVisto = () => {
  try {
    if (new URLSearchParams(window.location.search).get('saludo') === '0') return true;
    return sessionStorage.getItem(CLAVE_SALUDO) === '1';
  } catch {
    return false;
  }
};

interface Guia {
  introLista: boolean;
  saludo: boolean;
  // Pedido de narrar la presentación al abrirla (lo usa el botón «Sí, muéstrame»).
  narrarAlAbrir: boolean;
  // Marca de tiempo de la última vez que el avatar debe llamar la atención («Aquí estoy»).
  senal: number;
  senalar: () => void;
  setIntroLista: () => void;
  cerrarSaludo: () => void;
  pedirNarracion: () => void;
  tomarPedido: () => boolean;
}

export const useGuia = create<Guia>((set, get) => ({
  introLista: false,
  saludo: false,
  narrarAlAbrir: false,
  senal: 0,
  senalar: () => set({ senal: Date.now() }),
  setIntroLista: () => {
    if (get().introLista) return;
    set({ introLista: true, saludo: !saludoYaVisto() });
  },
  cerrarSaludo: () => {
    try {
      sessionStorage.setItem(CLAVE_SALUDO, '1');
    } catch {
      /* sin almacenamiento */
    }
    set({ saludo: false });
  },
  pedirNarracion: () => set({ narrarAlAbrir: true }),
  tomarPedido: () => {
    const p = get().narrarAlAbrir;
    if (p) set({ narrarAlAbrir: false });
    return p;
  },
}));

export const vozActiva = () => puedeHablar() && useAsistente.getState().voz;

// Habla un texto frase por frase (Chrome corta las frases largas) y avisa al terminar.
// Devuelve una función para detenerlo sin que se dispare el aviso de fin.
export function narrar(texto: string, onFin: () => void): () => void {
  let vivo = true;
  const fin = () => {
    if (vivo) {
      vivo = false;
      onFin();
    }
  };
  if (!vozActiva()) {
    // Sin voz: el subtítulo queda en pantalla el tiempo que tomaría leerlo.
    const ms = Math.max(4500, texto.split(/\s+/).length * 330);
    const t = setTimeout(fin, ms);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }
  // Tiempo mínimo en pantalla: si la voz falla o termina de golpe, el subtítulo igual se alcanza a leer.
  const inicio = Date.now();
  const minimo = texto.split(/\s+/).length * 260;
  const terminar = () => setTimeout(fin, Math.max(0, minimo - (Date.now() - inicio)));
  const frases = texto.split(/(?<=[.!?])\s+/).map((f) => f.trim()).filter(Boolean);
  let i = 0;
  const siguiente = () => {
    if (!vivo) return;
    if (i >= frases.length) return terminar();
    // Si el visitante silenció la voz a media narración, no se dice nada más.
    if (!vozActiva()) return terminar();
    const frase = frases[i++];
    let hecho = false;
    const listo = () => {
      if (hecho) return;
      hecho = true;
      clearTimeout(guardia);
      if (vivo) setTimeout(siguiente, 120);
    };
    // Si el navegador se traba y nunca avisa que terminó la frase, se sigue igual.
    const guardia = setTimeout(listo, frase.split(/\s+/).length * 700 + 3000);
    hablar(frase, listo);
  };
  siguiente();
  return () => {
    vivo = false;
    callar();
  };
}
