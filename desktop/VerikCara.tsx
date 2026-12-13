import React from 'react';
import type { LucideIcon } from 'lucide-react';

// La cara de Verik: una burbuja de conversación con un visor y ojos expresivos.
// Quieto parpadea y mira a los lados; hablando entrecierra los ojos y rebota; escuchando los abre.
//  - Como ícono (contorno, color del texto) sirve igual que un ícono de lucide.
//  - Con `relleno` (avatar), la burbuja es blanca, el visor oscuro y los ojos brillan.

const BURBUJA = 'M8 3.5h8A5 5 0 0 1 21 8.5v3.5a5 5 0 0 1-5 5h-5.2l-4.3 3.6V17A5 5 0 0 1 3 12V8.5a5 5 0 0 1 5-5z';

export interface PropsCara {
  size?: number | string;
  className?: string;
  strokeWidth?: number | string;
  relleno?: boolean;
  animo?: 'quieto' | 'hablando' | 'escuchando';
  color?: string;
}

export const VerikCara: React.FC<PropsCara> = ({ size = 24, className = '', strokeWidth = 2, relleno = false, animo = 'quieto', color }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    style={color ? { color } : undefined}
    className={`vc vc-${animo} ${className}`}
    aria-hidden="true"
    focusable="false"
  >
    <path d={BURBUJA} fill={relleno ? '#ffffff' : 'none'} stroke="currentColor" strokeWidth={relleno ? 0 : strokeWidth} strokeLinejoin="round" />
    {/* Visor */}
    <rect x="5.6" y="7.3" width="12.8" height="5.6" rx="2.8" fill={relleno ? 'var(--vc-visor, #241b52)' : 'currentColor'} />
    <g className="vc-mirada">
      <g className="vc-ojos" fill={relleno ? 'var(--vc-luz, #b9f3ff)' : 'var(--vc-ojos, #ffffff)'}>
        <rect className="vc-ojo" x="7.9" y="8.7" width="3.2" height="2.8" rx="1.4" />
        <rect className="vc-ojo" x="12.9" y="8.7" width="3.2" height="2.8" rx="1.4" />
      </g>
    </g>
  </svg>
);

// Para usarla donde se espera un ícono de lucide (escritorio, barra de tareas, celular).
export const VerikIcono = VerikCara as unknown as LucideIcon;
