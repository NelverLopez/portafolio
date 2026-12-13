import React, { useEffect, useState } from 'react';
import type { DayPart, Fiesta } from './season';

// Detalles de cada fecha especial, encima del cielo (en la versión 3D y en la liviana).

const useAncho = () => {
  const [w, setW] = useState(() => window.innerWidth);
  useEffect(() => {
    const f = () => setW(window.innerWidth);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return w;
};

// Guirnalda que cuelga en la parte de arriba: luces (Navidad, Año Nuevo) o banderines (Independencia).
const Guirnalda: React.FC<{ tipo: 'luces' | 'banderines' }> = ({ tipo }) => {
  const ancho = useAncho();
  const TRAMO = 140;
  const n = Math.ceil(ancho / TRAMO) + 1;
  const colores = tipo === 'luces' ? ['#ff5a5a', '#ffd166', '#4ade80', '#60a5fa', '#f472b6'] : ['#1d4ed8', '#ffffff', '#dc2626', '#ffffff'];
  const punto = (x0: number, t: number) => {
    // Curva cuadrática de (x0,4) a (x0+TRAMO,4) con control en (x0+TRAMO/2, 40)
    const x = x0 + TRAMO * t;
    const y = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * 40 + t * t * 4;
    return { x, y };
  };
  let k = 0;
  return (
    <svg className="fi-guirnalda" width="100%" height="64" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const x0 = i * TRAMO;
        return (
          <g key={i}>
            <path d={`M${x0} 4 Q${x0 + TRAMO / 2} 40 ${x0 + TRAMO} 4`} fill="none" stroke="rgba(20,24,32,.55)" strokeWidth="1.5" />
            {[0.2, 0.4, 0.6, 0.8].map((t) => {
              const { x, y } = punto(x0, t);
              const c = colores[k++ % colores.length];
              return tipo === 'luces' ? (
                <g key={t} transform={`translate(${x} ${y})`}>
                  <rect x="-2" y="-1" width="4" height="4" rx="1" fill="#2b2f36" />
                  <ellipse className="fi-foco" cx="0" cy="8" rx="4" ry="6" fill={c} style={{ animationDelay: `${(k % 7) * 0.35}s`, color: c }} />
                </g>
              ) : (
                <path key={t} d={`M${x - 9} ${y - 2} L${x + 9} ${y - 2} L${x} ${y + 18} Z`} fill={c} stroke="rgba(0,0,0,.15)" strokeWidth="0.5" />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

const FUEGOS = [
  { x: '18%', y: '22%', c: '#ffd166', d: 0 },
  { x: '62%', y: '15%', c: '#f472b6', d: 1.1 },
  { x: '82%', y: '32%', c: '#60a5fa', d: 2.0 },
  { x: '40%', y: '30%', c: '#4ade80', d: 2.9 },
];
const Fuegos: React.FC = () => (
  <div className="fi-capa" aria-hidden="true">
    {FUEGOS.map((f, i) => (
      <div key={i} className="fi-fuego" style={{ left: f.x, top: f.y, color: f.c, animationDelay: `${f.d}s` }}>
        {Array.from({ length: 14 }, (_, j) => (
          <span key={j} style={{ ['--a' as string]: `${(360 / 14) * j}deg`, animationDelay: `${f.d}s` }} />
        ))}
      </div>
    ))}
  </div>
);

const MURCIELAGO = 'M0 7 Q5 0 9 5 Q11 2 12 4 Q13 2 15 5 Q19 0 24 7 Q20 6 18 9 Q15 7 12 10 Q9 7 6 9 Q4 6 0 7Z';
const Murcielagos: React.FC = () => (
  <div className="fi-capa" aria-hidden="true">
    {[
      { top: '14%', dur: 26, del: 0, s: 1.4 },
      { top: '24%', dur: 32, del: 6, s: 1 },
      { top: '9%', dur: 22, del: 12, s: 1.2 },
      { top: '34%', dur: 38, del: 3, s: 0.8 },
      { top: '19%', dur: 29, del: 17, s: 1.1 },
    ].map((b, i) => (
      <svg key={i} className="fi-murcielago" viewBox="0 0 24 11" width={34 * b.s} style={{ top: b.top, animationDuration: `${b.dur}s`, animationDelay: `-${b.del}s` }}>
        <path className="fi-alas" d={MURCIELAGO} fill="#140c1c" />
      </svg>
    ))}
  </div>
);

const CORAZON = 'M12 21s-7.5-4.6-9.6-9.2C.8 8.2 3 4.5 6.6 4.5c2.2 0 3.6 1.3 5.4 3.4 1.8-2.1 3.2-3.4 5.4-3.4 3.6 0 5.8 3.7 4.2 7.3C19.5 16.4 12 21 12 21z';
const Corazones: React.FC = () => (
  <div className="fi-capa" aria-hidden="true">
    {Array.from({ length: 11 }, (_, i) => (
      <svg key={i} className="fi-corazon" viewBox="0 0 24 24" width={14 + (i % 4) * 6} style={{ left: `${(i * 9.3) % 100}%`, animationDuration: `${14 + (i % 5) * 3}s`, animationDelay: `-${i * 2.1}s` }}>
        <path d={CORAZON} fill={i % 3 ? '#f472b6' : '#fb7185'} />
      </svg>
    ))}
  </div>
);

export const FiestaFx: React.FC<{ fiesta: Fiesta; part: DayPart }> = ({ fiesta, part }) => {
  if (fiesta === 'navidad') return <Guirnalda tipo="luces" />;
  if (fiesta === 'anionuevo')
    return (
      <>
        <Guirnalda tipo="luces" />
        {(part === 'noche' || part === 'atardecer') && <Fuegos />}
      </>
    );
  if (fiesta === 'halloween') return <Murcielagos />;
  if (fiesta === 'independencia') return <Guirnalda tipo="banderines" />;
  if (fiesta === 'sanvalentin') return <Corazones />;
  return null;
};
