import React, { useEffect, useRef, useState } from 'react';
import { FolderKanban, MessageCircle, Volume2, VolumeX, X } from 'lucide-react';
import { VerikCara } from './VerikCara';
import { narrar, useGuia } from './guia';
import { useAsistente } from './asistente';
import { IA_NOMBRE } from './notificaciones';
import { useDesktop } from './store';
import { callar, puedeHablar } from './voz';

// Verik recibe al visitante después de la pantalla de entrada y se ofrece a explicar los proyectos.
// Al cerrarse, la tarjeta «vuela» hasta el avatar de la esquina para que quede claro dónde encontrarlo.

const SALUDO = `¡Hola! Soy ${IA_NOMBRE}, el asistente de Nelver. Si quieres conocer sus proyectos, te los explico. O ábrelos tú cuando quieras.`;
const SOLO = 'Perfecto. Si me necesitas, aquí estoy, en la esquina.';
const RESUMEN =
  'Con gusto. Nelver tiene cuatro proyectos en la carpeta Proyectos. Diagnóstico PC automatiza el diagnóstico de computadoras en un taller y registra cada equipo por técnico y por lote. ' +
  'Yo, Verik, soy el asistente de este portafolio. El portafolio mismo es el escritorio y el teléfono donde estás ahora. ' +
  'Y el sistema de inventario y cotizaciones fue su primer sistema, hecho en la práctica profesional. ¿Cuál te interesa? Te lo explico o te abro su presentación.';

const VerikSaludo: React.FC<{ mobile: boolean }> = ({ mobile }) => {
  const saludo = useGuia((s) => s.saludo);
  const voz = useAsistente((s) => s.voz);
  const [visible, setVisible] = useState(false);
  const [hablando, setHablando] = useState(false);
  const [volando, setVolando] = useState(false);
  const tarjeta = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!saludo) return;
    let parar: (() => void) | undefined;
    const t = setTimeout(() => {
      setVisible(true);
      setHablando(true);
      parar = narrar(SALUDO, () => setHablando(false));
    }, 700);
    return () => {
      clearTimeout(t);
      parar?.();
    };
  }, [saludo]);

  if (!saludo || !visible) return null;

  const cerrar = () => {
    callar();
    useGuia.getState().cerrarSaludo();
  };
  // La tarjeta se encoge hasta el avatar; al llegar, el avatar late y dice «Aquí estoy».
  const irAlAvatar = (despues?: () => void, avisar = true) => {
    callar();
    const el = tarjeta.current;
    const destino = document.querySelector('.va-orbe');
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const terminar = () => {
      cerrar();
      if (avisar) useGuia.getState().senalar();
      despues?.();
    };
    if (!el || !destino || quieto) return terminar();
    const a = el.getBoundingClientRect();
    const b = destino.getBoundingClientRect();
    el.style.setProperty('--vs-x', `${b.left + b.width / 2 - (a.left + a.width / 2)}px`);
    el.style.setProperty('--vs-y', `${b.top + b.height / 2 - (a.top + a.height / 2)}px`);
    setVolando(true);
    setTimeout(terminar, 520);
  };
  const abrir = (app: string) => {
    if (mobile) {
      try {
        window.history.pushState({ app }, '');
      } catch {
        /* sin historial */
      }
    }
    useDesktop.getState().openApp(app);
  };
  const explicar = () =>
    irAlAvatar(() => {
      abrir('asistente');
      useAsistente.getState().presentar(RESUMEN);
    }, false);
  const verProyectos = () => irAlAvatar(() => abrir('proyectos'));
  const solo = () => irAlAvatar(() => setTimeout(() => narrar(SOLO, () => undefined), 80));

  return (
    <div ref={tarjeta} className={'vs-root' + (mobile ? ' vs-tel' : '') + (volando ? ' vs-volando' : '')} role="dialog" aria-label={`${IA_NOMBRE} te da la bienvenida`}>
      <div className="vs-cabeza">
        <span className={'vs-orbe' + (hablando ? ' vs-orbe-on' : '')} aria-hidden="true"><VerikCara size={24} relleno animo={hablando && voz ? 'hablando' : 'quieto'} /></span>
        <div className="vs-nombre"><b>{IA_NOMBRE}</b><span>{hablando && voz ? 'Hablando…' : 'Asistente de Nelver'}</span></div>
        {puedeHablar() && (
          <button
            className={'vs-voz' + (voz ? ' vs-voz-on' : '')}
            onClick={() => {
              if (voz) {
                callar();
                useAsistente.getState().setVoz(false);
              } else {
                useAsistente.getState().setVoz(true);
                setHablando(true);
                narrar(SALUDO, () => setHablando(false));
              }
            }}
            aria-pressed={voz}
            title={voz ? 'Silenciar a Verik' : 'Escuchar a Verik'}
          >
            {voz ? <Volume2 size={15} /> : <VolumeX size={15} />} {voz ? 'Voz activa' : 'Escuchar'}
          </button>
        )}
        <button className="vs-icono" onClick={() => irAlAvatar()} aria-label="Cerrar"><X size={16} /></button>
      </div>
      <p className="vs-texto">{SALUDO}</p>
      <div className="vs-acciones">
        <button className="vs-btn vs-btn-primario" onClick={explicar}><MessageCircle size={16} /> Explícamelos</button>
        <button className="vs-btn" onClick={verProyectos}><FolderKanban size={16} /> Abrir Proyectos</button>
        <button className="vs-btn vs-btn-texto" onClick={solo}>Explorar solo</button>
      </div>
    </div>
  );
};

export default VerikSaludo;
