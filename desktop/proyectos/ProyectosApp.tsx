import React from 'react';
import { Github, Presentation } from 'lucide-react';
import './proyectos.css';
import { useProyectos } from '../presentacion/github';
import { useDesktop } from '../store';

// Carpeta «Proyectos»: de cada uno, qué resuelve, su presentación y su repositorio de muestra.

export const appDePresentacion = (id: string) => 'pres-' + id;

const ProyectosApp: React.FC = () => {
  const openApp = useDesktop((s) => s.openApp);
  const proyectos = useProyectos((s) => s.lista);
  return (
    <div className="pj-root">
      <header className="pj-cab">
        <h2 className="pj-h">Proyectos</h2>
        <p className="pj-sobre">
          Algunos son proyectos cerrados y su código original es privado. Sus versiones de muestra, con datos ficticios,
          están en GitHub y dan una idea base de cómo se desarrollaron.
        </p>
      </header>
      <div className="pj-lista">
        {proyectos.map((p) => {
          const I = p.icon;
          return (
            <article key={p.id} className="pj-card" style={{ ['--pj-color' as string]: p.color }}>
              <div className="pj-top">
                <span className="pj-ico"><I size={22} /></span>
                <div>
                  <span className="pj-tipo">{p.ficha.tipo}{p.cerrado ? ' · proyecto cerrado' : ''}</span>
                  <h3>{p.nombre}</h3>
                </div>
              </div>
              <p className="pj-resuelve">{p.ficha.solucion}</p>
              <div className="pj-acciones">
                <button className="pj-btn pj-btn-primario" onClick={() => openApp(appDePresentacion(p.id))}>
                  <Presentation size={15} /> Ver presentación
                </button>
                {p.repo ? (
                  <a className="pj-btn" href={p.repo} target="_blank" rel="noreferrer">
                    <Github size={15} /> GitHub
                  </a>
                ) : (
                  <span className="pj-btn pj-btn-off" title="El repositorio de muestra se publicará pronto">
                    <Github size={15} /> GitHub: próximamente
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default ProyectosApp;
