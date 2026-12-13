import React from 'react';
import { Cloud, CloudLightning, CloudRain, Moon, Sun, Sunrise, Sunset, type LucideIcon } from 'lucide-react';
import { useDesktop } from './store';
import { CLIMA_LABEL, FIESTA_LABEL, PART_LABEL, type Clima, type DayPart, type Fiesta } from './season';

// Ícono del ambiente actual (barra de tareas, celular).
export function iconoAmbiente(clima: Clima, part: DayPart): LucideIcon {
  if (clima === 'tormenta') return CloudLightning;
  if (clima === 'lluvia') return CloudRain;
  if (clima === 'nublado') return Cloud;
  return part === 'noche' ? Moon : part === 'amanecer' ? Sunrise : part === 'atardecer' ? Sunset : Sun;
}

const horaTexto = () => new Date().toLocaleTimeString('es-CR', { timeZone: 'America/Costa_Rica', hour: 'numeric', minute: '2-digit' });

export function resumenClima(): string {
  const { infoClima, clima } = useDesktop.getState();
  if (!infoClima) return '';
  return `Ahora en ${infoClima.lugar}: ${CLIMA_LABEL[clima].toLowerCase()}${infoClima.temperatura != null ? ` · ${infoClima.temperatura} °C` : ''}`;
}

// Opciones del fondo: cada parte puede seguir lo automático o elegirse a mano para probar.
const MoodOpciones: React.FC<{ p: 'dk' | 'ph' }> = ({ p }) => {
  const part = useDesktop((s) => s.part);
  const clima = useDesktop((s) => s.clima);
  const fiesta = useDesktop((s) => s.fiesta);
  const manual = useDesktop((s) => s.manual);
  const info = useDesktop((s) => s.infoClima);
  const { setMood, autoMood } = useDesktop.getState();
  const pill = (on: boolean) => `${p}-pill` + (on ? ` ${p}-pill-on` : '');
  const titulo = p === 'dk' ? 'dk-popup-title' : 'ph-hoja-tit';
  const fila = p === 'dk' ? 'dk-mood-row' : 'ph-pills';

  const grupo = <K extends 'clima' | 'fiesta' | 'part'>(k: K, nombre: string, etiquetas: Record<string, string>, actual: string) => (
    <>
      <p className={titulo}>{nombre}</p>
      <div className={fila}>
        <button className={pill(!manual[k])} onClick={() => autoMood(k)}>Automático</button>
        {Object.keys(etiquetas).map((v) => (
          <button key={v} className={pill(!!manual[k] && actual === v)} onClick={() => setMood({ [k]: v } as Partial<{ clima: Clima; fiesta: Fiesta; part: DayPart }>)}>
            {etiquetas[v]}
          </button>
        ))}
      </div>
    </>
  );

  return (
    <>
      <p className={`${p}-mood-ahora`}>
        {info
          ? `Ahora en ${info.lugar}, Costa Rica: ${CLIMA_LABEL[clima].toLowerCase()}${info.temperatura != null ? ` · ${info.temperatura} °C` : ''} · ${horaTexto()}`
          : 'El fondo sigue la hora, el clima y las fechas de Costa Rica.'}
      </p>
      {grupo('clima', 'Clima', CLIMA_LABEL, clima)}
      {grupo('part', 'Momento del día', PART_LABEL, part)}
      {grupo('fiesta', 'Fecha especial', FIESTA_LABEL, fiesta)}
    </>
  );
};

export default MoodOpciones;
