import React, { Suspense, lazy, useMemo } from 'react';
import { lloviendo, skyColors } from './season';
import { FiestaFx } from './Fiesta';
import { useDesktop } from './store';

const Scene = lazy(() => import('./Scene'));

function canUse3D(mobile: boolean): boolean {
  if (mobile) return false;
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get('fx') === 'css') return false;
    if (q.get('fx') === '3d') return true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const cores = navigator.hardwareConcurrency || 4;
    if (cores < 4) return false;
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

// Versión liviana del fondo: solo CSS, para celulares y equipos lentos.
const CssFx: React.FC = () => {
  const part = useDesktop((s) => s.part);
  const clima = useDesktop((s) => s.clima);
  const fiesta = useDesktop((s) => s.fiesta);
  const estrellas = part === 'noche' && (clima === 'despejado' || clima === 'nublado');
  return (
    <>
      {estrellas && <div className={'dk-fx dk-fx-stars' + (clima === 'nublado' ? ' dk-fx-tenue' : '')} />}
      {clima !== 'despejado' && <div className={'dk-fx dk-fx-nubes dk-fx-nubes-' + clima} />}
      {lloviendo(clima) && <div className={'dk-fx dk-fx-rain' + (clima === 'tormenta' ? ' dk-fx-rain-fuerte' : '')} />}
      {fiesta === 'navidad' && !lloviendo(clima) && <div className="dk-fx dk-fx-snow" />}
    </>
  );
};

const Wallpaper: React.FC<{ mobile: boolean }> = ({ mobile }) => {
  const part = useDesktop((s) => s.part);
  const clima = useDesktop((s) => s.clima);
  const fiesta = useDesktop((s) => s.fiesta);
  const [top, bottom] = skyColors(part, clima, fiesta);
  const use3D = useMemo(() => canUse3D(mobile), [mobile]);

  return (
    <div className="dk-wall" style={{ background: `linear-gradient(${top}, ${bottom})` }} aria-hidden="true">
      {use3D ? (
        <Suspense fallback={<CssFx />}>
          <Scene part={part} clima={clima} fiesta={fiesta} />
        </Suspense>
      ) : (
        <CssFx />
      )}
      {clima === 'tormenta' && <div className="dk-fx dk-fx-rayo" />}
      <FiestaFx fiesta={fiesta} part={part} />
    </div>
  );
};

export default Wallpaper;
