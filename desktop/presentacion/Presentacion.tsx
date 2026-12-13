import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Github, Lock, Volume2, VolumeX, Pause, Play, PlayCircle } from 'lucide-react';
import './presentacion.css';
import { NOTA_MUESTRA, NOTA_PROPIO, type Presentacion as Pres } from './diapos';
import { narrar, useGuia } from '../guia';
import { IA_NOMBRE } from '../notificaciones';
import { useDesktop } from '../store';
import { VerikCara } from '../VerikCara';
import { useAsistente } from '../asistente';
import { callar, puedeHablar } from '../voz';

const Presentacion: React.FC<{ pres: Pres; onSimulacion: () => void }> = ({ pres, onSimulacion }) => {
  const [i, setI] = useState(0);
  const [narrando, setNarrando] = useState(false);
  const voz = useAsistente((s) => s.voz);
  const raiz = useRef<HTMLDivElement>(null);
  const total = pres.diapos.length;
  const d = pres.diapos[i];

  // Si el visitante pidió el recorrido desde el saludo, Verik empieza a narrar solo.
  useEffect(() => {
    if (useGuia.getState().tomarPedido()) setNarrando(true);
    raiz.current?.focus({ preventScroll: true });
  }, []);

  // Verik narra la diapositiva actual y pasa a la siguiente al terminar.
  useEffect(() => {
    if (!narrando) return;
    const parar = narrar(d.narracion, () => {
      if (i < total - 1) setTimeout(() => setI((x) => Math.min(x + 1, total - 1)), 500);
      else setNarrando(false);
    });
    return parar;
    // Al activar o silenciar la voz, la diapositiva actual se vuelve a narrar con el modo nuevo.
  }, [narrando, i, d.narracion, total, voz]);

  const ir = (n: number) => setI(Math.max(0, Math.min(total - 1, n)));
  const alternar = () => {
    if (!narrando && i === total - 1) setI(0);
    setNarrando((v) => !v);
  };

  const I = d.icon;
  return (
    <div
      ref={raiz}
      className="pr-root"
      style={{ ['--pr-acento' as string]: pres.color }}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') ir(i + 1);
        else if (e.key === 'ArrowLeft') ir(i - 1);
      }}
      aria-roledescription="presentación"
    >
      <div className="pr-escena">
        <article key={i} className={'pr-diapo pr-t-' + d.tipo} aria-live="polite">
          <p className="pr-kicker">{d.kicker}</p>
          {d.tipo === 'portada' && I && <span className="pr-portada-ico"><I size={34} /></span>}
          <h2 className="pr-titulo">{d.titulo}</h2>
          {d.texto && d.tipo !== 'equipo' && <p className="pr-texto">{d.texto}</p>}

          {d.tipo === 'portada' && (
            <dl className="pr-ficha">
              <div><dt>Problema</dt><dd>{pres.ficha.problema}</dd></div>
              <div><dt>Solución</dt><dd>{pres.ficha.solucion}</dd></div>
              <div><dt>Resultado</dt><dd>{pres.ficha.resultado}</dd></div>
              <div><dt>Tecnologías</dt><dd className="pr-ficha-tags">{pres.ficha.tecnologias.map((t) => <span key={t}>{t}</span>)}</dd></div>
            </dl>
          )}

          {(d.tipo === 'puntos' || d.tipo === 'equipo') && d.puntos && (
            <ul className={'pr-puntos' + (d.puntos.length > 4 ? ' pr-puntos-3' : '')}>
              {d.puntos.map((p, k) => {
                const P = p.icon;
                return (
                  <li key={p.t} style={{ animationDelay: `${120 + k * 90}ms` }}>
                    <span className="pr-p-ico"><P size={20} /></span>
                    <div><b>{p.t}</b>{p.d && <span>{p.d}</span>}</div>
                  </li>
                );
              })}
            </ul>
          )}

          {d.tipo === 'etapas' && d.puntos && (
            <ol className="pr-etapas">
              {d.puntos.map((p, k) => {
                const P = p.icon;
                return (
                  <li key={p.t} style={{ animationDelay: `${120 + k * 160}ms` }}>
                    <span className="pr-e-n">{k + 1}</span>
                    <span className="pr-e-ico"><P size={26} /></span>
                    <b>{p.t}</b>
                    <span>{p.d}</span>
                  </li>
                );
              })}
            </ol>
          )}

          {d.tipo === 'equipo' && d.texto && (
            <div className="pr-tags">{d.texto.split(' · ').map((t) => <span key={t}>{t}</span>)}</div>
          )}

          {d.tipo === 'final' && (
            <>
              <p className="pr-nota">{pres.cerrado ? <Lock size={16} /> : <Github size={16} />} {pres.cerrado ? NOTA_MUESTRA : pres.repo ? 'Es un proyecto propio y su código está publicado en GitHub.' : NOTA_PROPIO}</p>
              <div className="pr-acciones">
                {pres.repo ? (
                  <a className="pr-btn pr-btn-primario" href={pres.repo} target="_blank" rel="noreferrer">
                    <Github size={18} /> {pres.cerrado ? 'Ver la versión de muestra en GitHub' : 'Ver el código en GitHub'}
                  </a>
                ) : (
                  <span className="pr-btn pr-btn-off">
                    <Github size={18} /> Repositorio en GitHub: próximamente
                  </span>
                )}
                {pres.demoApp && (
                  <button className="pr-btn" onClick={() => { setNarrando(false); onSimulacion(); }}>
                    <PlayCircle size={18} /> {pres.demoTexto}
                  </button>
                )}
              </div>
            </>
          )}
          {d.tipo !== 'portada' && d.tipo !== 'final' && I && <span className="pr-fondo-ico" aria-hidden="true"><I size={180} /></span>}
        </article>
      </div>

      <div className={'pr-narrador' + (narrando ? ' pr-narrando' : '')}>
        <span className="pr-orbe" aria-hidden="true"><VerikCara size={20} relleno animo={narrando && voz ? 'hablando' : 'quieto'} /></span>
        {narrando ? (
          <p className="pr-sub"><b>{IA_NOMBRE}:</b> {d.narracion}</p>
        ) : (
          <p className="pr-sub pr-sub-quieto">{IA_NOMBRE} puede contarte este proyecto con subtítulos{puedeHablar() ? ' o en voz alta' : ''}.</p>
        )}
        {puedeHablar() && (
          <button
            className={'pr-btn pr-btn-sm pr-voz' + (voz ? ' pr-voz-on' : '')}
            onClick={() => { if (voz) callar(); useAsistente.getState().setVoz(!voz); }}
            aria-pressed={voz}
            title={voz ? 'Silenciar a Verik' : 'Escuchar a Verik en voz alta'}
          >
            {voz ? <Volume2 size={15} /> : <VolumeX size={15} />}<span className="pr-voz-txt">{voz ? 'Voz' : 'Sin voz'}</span>
          </button>
        )}
        <button className="pr-btn pr-btn-sm" onClick={alternar}>
          {narrando ? <><Pause size={15} /> Pausar</> : <><Play size={15} /> {i === 0 ? 'Que me lo cuente' : i === total - 1 ? 'Repetir' : 'Seguir'}</>}
        </button>
      </div>

      <nav className="pr-nav" aria-label="Diapositivas">
        <button className="pr-flecha" onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Anterior"><ChevronLeft size={20} /></button>
        <div className="pr-puntos-nav">
          {pres.diapos.map((x, k) => (
            <button key={k} className={'pr-dot' + (k === i ? ' pr-dot-on' : '')} onClick={() => ir(k)} aria-label={`Diapositiva ${k + 1}: ${x.kicker}`} aria-current={k === i} />
          ))}
        </div>
        <span className="pr-cuenta">{i + 1} / {total}</span>
        <button className="pr-flecha" onClick={() => ir(i + 1)} disabled={i === total - 1} aria-label="Siguiente"><ChevronRight size={20} /></button>
      </nav>
    </div>
  );
};

export default Presentacion;
