import { create } from 'zustand';
import { getApp } from './apps';
import { Clima, DayPart, Fiesta, climaPorEpoca, fiestaParaFecha, moodDeUrl, partForTime } from './season';

export interface WinState {
  id: string;
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  z: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DesktopState {
  wins: Record<string, WinState>;
  zTop: number;
  activeId: string | null;
  startOpen: boolean;
  moodOpen: boolean;
  part: DayPart;
  clima: Clima;
  fiesta: Fiesta;
  // Qué eligió el visitante a mano (deja de seguirse lo automático en eso).
  manual: Partial<Record<'part' | 'clima' | 'fiesta', boolean>>;
  // Clima real recibido del servidor, para mostrarlo.
  infoClima: { lugar: string; temperatura: number | null } | null;
  openApp: (id: string) => void;
  closeApp: (id: string) => void;
  minimizeApp: (id: string) => void;
  focusApp: (id: string) => void;
  toggleMax: (id: string) => void;
  setGeometry: (id: string, g: Partial<Pick<WinState, 'x' | 'y' | 'w' | 'h'>>) => void;
  setStartOpen: (v: boolean) => void;
  setMoodOpen: (v: boolean) => void;
  setMood: (m: Partial<{ part: DayPart; clima: Clima; fiesta: Fiesta }>) => void;
  // Vuelve a lo automático en una o todas las partes del ambiente.
  autoMood: (k?: 'part' | 'clima' | 'fiesta') => void;
  // Lo calculado solo (hora, clima real, fecha); respeta lo que el visitante eligió.
  setAuto: (m: Partial<{ part: DayPart; clima: Clima; fiesta: Fiesta }>, info?: { lugar: string; temperatura: number | null }) => void;
}

const ahora = new Date();
const deUrl = moodDeUrl();
// Último valor automático de cada parte, para volver a él cuando el visitante elige «Automático».
const auto = { part: partForTime(ahora), clima: climaPorEpoca(ahora), fiesta: fiestaParaFecha(ahora) };

export const useDesktop = create<DesktopState>((set, get) => ({
  wins: {},
  zTop: 10,
  activeId: null,
  startOpen: false,
  moodOpen: false,
  part: deUrl.part ?? auto.part,
  clima: deUrl.clima ?? auto.clima,
  fiesta: deUrl.fiesta ?? auto.fiesta,
  manual: { part: !!deUrl.part, clima: !!deUrl.clima, fiesta: !!deUrl.fiesta },
  infoClima: null,

  openApp: (id) => {
    const app = getApp(id);
    if (!app) return;
    const { wins, zTop } = get();
    const z = zTop + 1;
    const existing = wins[id];
    if (existing) {
      set({
        wins: { ...wins, [id]: { ...existing, open: true, minimized: false, z } },
        zTop: z,
        activeId: id,
        startOpen: false,
      });
      return;
    }
    const openCount = Object.values(wins).filter((w) => w.open).length;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const w = Math.min(app.w, vw - 40);
    const h = Math.min(app.h, vh - 110);
    const x = Math.max(12, Math.min(vw - w - 12, 240 + openCount * 28));
    const y = Math.max(12, Math.min(vh - h - 60, 40 + openCount * 28));
    set({
      wins: { ...wins, [id]: { id, open: true, minimized: false, maximized: false, z, x, y, w, h } },
      zTop: z,
      activeId: id,
      startOpen: false,
    });
  },

  closeApp: (id) => {
    const { wins } = get();
    if (!wins[id]) return;
    const next = { ...wins };
    delete next[id];
    set({ wins: next, activeId: get().activeId === id ? null : get().activeId });
  },

  minimizeApp: (id) => {
    const { wins } = get();
    if (!wins[id]) return;
    set({ wins: { ...wins, [id]: { ...wins[id], minimized: true } }, activeId: null });
  },

  focusApp: (id) => {
    const { wins, zTop } = get();
    if (!wins[id]) return;
    const z = zTop + 1;
    set({
      wins: { ...wins, [id]: { ...wins[id], z, minimized: false } },
      zTop: z,
      activeId: id,
      startOpen: false,
      moodOpen: false,
    });
  },

  toggleMax: (id) => {
    const { wins } = get();
    if (!wins[id]) return;
    set({ wins: { ...wins, [id]: { ...wins[id], maximized: !wins[id].maximized } } });
  },

  setGeometry: (id, g) => {
    const { wins } = get();
    if (!wins[id]) return;
    set({ wins: { ...wins, [id]: { ...wins[id], ...g } } });
  },

  setStartOpen: (v) => set({ startOpen: v, moodOpen: false }),
  setMoodOpen: (v) => set({ moodOpen: v, startOpen: false }),
  setMood: (m) =>
    set((s) => ({
      ...m,
      manual: { ...s.manual, ...Object.fromEntries(Object.keys(m).map((k) => [k, true])) },
    })),
  autoMood: (k) =>
    set((s) => {
      const claves = k ? [k] : (['part', 'clima', 'fiesta'] as const);
      const manual = { ...s.manual };
      const cambios: Record<string, unknown> = {};
      claves.forEach((c) => {
        manual[c] = false;
        cambios[c] = auto[c];
      });
      return { ...cambios, manual };
    }),
  setAuto: (m, info) =>
    set((s) => {
      Object.assign(auto, m);
      const cambios: Record<string, unknown> = info ? { infoClima: info } : {};
      (Object.keys(m) as ('part' | 'clima' | 'fiesta')[]).forEach((k) => {
        if (!s.manual[k] && s[k] !== m[k]) cambios[k] = m[k];
      });
      return cambios;
    }),
}));

