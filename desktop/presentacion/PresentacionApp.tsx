import React from 'react';
import Presentacion from './Presentacion';
import { useProyectos } from './github';
import { useDesktop } from '../store';

// Ventana con la presentación de un proyecto (los fijos y los que llegan desde GitHub).
const PresentacionApp: React.FC<{ id: string }> = ({ id }) => {
  const pres = useProyectos((s) => s.lista.find((p) => p.id === id));
  if (!pres) return null;
  const alFinal = () => {
    const d = useDesktop.getState();
    if (pres.demoApp) d.openApp(pres.demoApp);
    else d.closeApp('pres-' + id);
  };
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <Presentacion pres={pres} onSimulacion={alFinal} />
    </div>
  );
};

export default PresentacionApp;
