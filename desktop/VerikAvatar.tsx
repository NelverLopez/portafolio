import React, { useEffect, useState } from 'react';
import { VerikCara } from './VerikCara';
import { useGuia } from './guia';
import { useAsistente } from './asistente';
import { IA_NOMBRE } from './notificaciones';
import { useDesktop } from './store';

// Verik vive en una esquina: siempre se sabe dónde está y con un toque se abre la conversación.

const VerikAvatar: React.FC<{ mobile: boolean; onAbrir: () => void }> = ({ mobile, onAbrir }) => {
  const introLista = useGuia((s) => s.introLista);
  const saludo = useGuia((s) => s.saludo);
  const senal = useGuia((s) => s.senal);
  const estado = useAsistente((s) => s.estado);
  const chatAbierto = useDesktop((s) => {
    const w = s.wins['asistente'];
    return !!w && w.open && !w.minimized;
  });
  const [aviso, setAviso] = useState(false);

  // Cuando el saludo «vuela» hasta aquí, el avatar late y dice dónde está.
  useEffect(() => {
    if (!senal) return;
    setAviso(true);
    const t = setTimeout(() => setAviso(false), 4500);
    return () => clearTimeout(t);
  }, [senal]);

  if (!introLista) return null;
  // En la computadora se esconde mientras la ventana de Verik está a la vista.
  const oculto = saludo || (!mobile && chatAbierto && !aviso);

  return (
    <div className={'va-root' + (mobile ? ' va-tel' : '') + (oculto ? ' va-oculto' : '') + (aviso ? ' va-aviso' : '')}>
      {aviso && <p className="va-burbuja" role="status">Aquí estoy. Tócame si me necesitas.</p>}
      <button
        className={'va-orbe' + (estado === 'hablando' || estado === 'escuchando' ? ' va-activo' : '')}
        onClick={() => {
          setAviso(false);
          onAbrir();
        }}
        aria-label={`Hablar con ${IA_NOMBRE}`}
        title={`Hablar con ${IA_NOMBRE}`}
        tabIndex={oculto ? -1 : 0}
      >
        <VerikCara size={mobile ? 30 : 32} relleno animo={estado === 'hablando' ? 'hablando' : estado === 'escuchando' ? 'escuchando' : 'quieto'} />
      </button>
    </div>
  );
};

export default VerikAvatar;
