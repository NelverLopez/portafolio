import { create } from 'zustand';
import { useDesktop } from './store';

// Nombre de la IA del portafolio. Cambiarlo aquí lo cambia en todo el sitio.
export const IA_NOMBRE = 'Verik';

export interface Notificacion {
  id: number;
  app: string;
  titulo: string;
  texto: string;
  hora: string;
  leida: boolean;
}

interface Estado {
  items: Notificacion[];
  aviso: number | null; // la que se muestra flotando ahora
  centroAbierto: boolean;
  publicar: (n: Omit<Notificacion, 'id' | 'hora' | 'leida'>) => void;
  ocultarAviso: () => void;
  quitar: (id: number) => void;
  limpiar: () => void;
  marcarLeidas: () => void;
  setCentro: (v: boolean) => void;
  abrir: (n: Notificacion) => void;
}

let siguiente = 1;

export const useNotificaciones = create<Estado>((set, get) => ({
  items: [],
  aviso: null,
  centroAbierto: false,
  publicar: (n) => {
    const id = siguiente++;
    set((s) => ({ items: [{ ...n, id, hora: new Date().toISOString(), leida: false }, ...s.items].slice(0, 20), aviso: id }));
  },
  ocultarAviso: () => set({ aviso: null }),
  quitar: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id), aviso: s.aviso === id ? null : s.aviso })),
  limpiar: () => set({ items: [], aviso: null }),
  marcarLeidas: () => set((s) => ({ items: s.items.map((x) => ({ ...x, leida: true })) })),
  setCentro: (v) => {
    set({ centroAbierto: v, aviso: null });
    if (v) get().marcarLeidas();
  },
  abrir: (n) => {
    set((s) => ({ items: s.items.map((x) => (x.id === n.id ? { ...x, leida: true } : x)), aviso: null, centroAbierto: false }));
    useDesktop.getState().openApp(n.app);
  },
}));

// La app se está viendo ahora mismo (abierta, no minimizada y al frente).
export function appVisible(id: string) {
  const s = useDesktop.getState();
  const w = s.wins[id];
  return !!w && w.open && !w.minimized && s.activeId === id;
}

// Publica solo si el visitante está mirando otra cosa.
export function avisarSiNoSeVe(app: string, titulo: string, texto: string) {
  if (appVisible(app)) return;
  useNotificaciones.getState().publicar({ app, titulo, texto });
}
