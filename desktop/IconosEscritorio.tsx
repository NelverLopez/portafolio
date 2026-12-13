import React, { useEffect, useRef, useState } from 'react';
import type { AppDef } from './apps';

// Íconos del escritorio que se pueden arrastrar. Se acomodan en una cuadrícula; si caen sobre otro,
// intercambian lugar. Las posiciones quedan guardadas en este navegador.

const CELDA = 96;
const MARGEN = 14;
const CLAVE = 'nl-iconos';
type Celda = { c: number; r: number };
type Mapa = Record<string, Celda>;

const leer = (): Mapa => {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) || '{}');
  } catch {
    return {};
  }
};
const guardar = (m: Mapa) => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(m));
  } catch {
    /* sin almacenamiento */
  }
};

function useTamano(bottom: number) {
  const [t, setT] = useState(() => ({ w: window.innerWidth, h: window.innerHeight - bottom }));
  useEffect(() => {
    const f = () => setT({ w: window.innerWidth, h: window.innerHeight - bottom });
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, [bottom]);
  return t;
}

// Ubica cada ícono: el guardado si cabe y está libre; si no, el siguiente hueco por columnas.
function acomodar(ids: string[], guardado: Mapa, filas: number, cols: number): Mapa {
  const res: Mapa = {};
  const ocupada = new Set<string>();
  const k = (p: Celda) => `${p.c},${p.r}`;
  ids.forEach((id) => {
    const p = guardado[id];
    if (p && p.c < cols && p.r < filas && !ocupada.has(k(p))) {
      res[id] = p;
      ocupada.add(k(p));
    }
  });
  let i = 0;
  ids.forEach((id) => {
    if (res[id]) return;
    let p: Celda;
    do {
      p = { c: Math.floor(i / filas), r: i % filas };
      i++;
    } while (ocupada.has(k(p)));
    res[id] = p;
    ocupada.add(k(p));
  });
  return res;
}

interface Props {
  apps: AppDef[];
  bottom: number;
  seleccionado: string | null;
  onSeleccionar: (id: string) => void;
  onAbrir: (id: string) => void;
}

const IconosEscritorio: React.FC<Props> = ({ apps, bottom, seleccionado, onSeleccionar, onAbrir }) => {
  const { w, h } = useTamano(bottom);
  const filas = Math.max(1, Math.floor((h - MARGEN * 2) / CELDA));
  const cols = Math.max(1, Math.floor((w - MARGEN * 2) / CELDA));
  const [guardado, setGuardado] = useState<Mapa>(leer);
  const pos = acomodar(apps.map((a) => a.id), guardado, filas, cols);
  const [arrastre, setArrastre] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const inicio = useRef<{ id: string; x: number; y: number; movio: boolean } | null>(null);

  const soltar = (id: string, dx: number, dy: number) => {
    const desde = pos[id];
    const destino: Celda = {
      c: Math.min(cols - 1, Math.max(0, Math.round((desde.c * CELDA + dx) / CELDA))),
      r: Math.min(filas - 1, Math.max(0, Math.round((desde.r * CELDA + dy) / CELDA))),
    };
    const otro = Object.keys(pos).find((k) => k !== id && pos[k].c === destino.c && pos[k].r === destino.r);
    const nuevo: Mapa = { ...pos, [id]: destino };
    if (otro) nuevo[otro] = desde;
    setGuardado(nuevo);
    guardar(nuevo);
  };

  return (
    <nav className="dk-icons dk-icons-libre" style={{ bottom }} aria-label="Escritorio">
      {apps.map((a) => {
        const I = a.icon;
        const p = pos[a.id];
        const mueve = arrastre?.id === a.id;
        return (
          <button
            key={a.id}
            className={'dk-icon' + (seleccionado === a.id ? ' dk-icon-sel' : '') + (mueve ? ' dk-icon-arrastre' : '')}
            style={{
              left: MARGEN + p.c * CELDA,
              top: MARGEN + p.r * CELDA,
              transform: mueve ? `translate(${arrastre.dx}px, ${arrastre.dy}px)` : undefined,
            }}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              e.stopPropagation();
              inicio.current = { id: a.id, x: e.clientX, y: e.clientY, movio: false };
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const s = inicio.current;
              if (!s || s.id !== a.id) return;
              const dx = e.clientX - s.x;
              const dy = e.clientY - s.y;
              if (!s.movio && Math.hypot(dx, dy) < 6) return;
              s.movio = true;
              setArrastre({ id: a.id, dx, dy });
            }}
            onPointerUp={(e) => {
              const s = inicio.current;
              inicio.current = null;
              if (!s || s.id !== a.id) return;
              if (s.movio) {
                soltar(a.id, e.clientX - s.x, e.clientY - s.y);
                setArrastre(null);
              }
            }}
            onPointerCancel={() => {
              inicio.current = null;
              setArrastre(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSeleccionar(a.id);
            }}
            onDoubleClick={() => onAbrir(a.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onAbrir(a.id);
              }
            }}
            onMouseDown={(e) => e.stopPropagation()}
            title="Doble clic para abrir · arrástralo para moverlo"
          >
            <span className="dk-icon-tile" style={{ background: a.color }}>
              <I size={26} color="#fff" />
            </span>
            <span className="dk-icon-label">{a.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default IconosEscritorio;
