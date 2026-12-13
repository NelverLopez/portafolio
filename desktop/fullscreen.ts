import { useEffect, useState } from 'react';

// Pantalla completa: los navegadores solo la permiten después de un toque o clic del visitante,
// así que se pide en la primera interacción. Si el visitante sale (por ejemplo con Esc) y vuelve a
// tocar el escritorio, se pide otra vez. Si la quitó con el botón, se respeta hasta que la vuelva a activar.
// El aviso «Presiona Esc para salir» lo pone el navegador cada vez y no se puede quitar.

type DocFs = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => Promise<void> };
type ElFs = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

const doc = () => document as DocFs;
export const enPantallaCompleta = () => !!(doc().fullscreenElement || doc().webkitFullscreenElement);
export const puedePantallaCompleta = () => {
  const el = document.documentElement as ElFs;
  return !!(el.requestFullscreen || el.webkitRequestFullscreen) && (document.fullscreenEnabled ?? true);
};
// Instalada como app (agregada a la pantalla de inicio): ya abre sin barras del navegador.
const instalada = () => {
  try {
    return window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  } catch {
    return false;
  }
};

export async function entrar() {
  const el = document.documentElement as ElFs;
  try {
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
    else await el.webkitRequestFullscreen?.();
  } catch {
    /* el navegador lo negó: el sitio sigue normal */
  }
}

export async function salir() {
  try {
    if (document.exitFullscreen) await document.exitFullscreen();
    else await doc().webkitExitFullscreen?.();
  } catch {
    /* nada que hacer */
  }
}

let forzadoUnaVez = false;
let apagadaAMano = false;

// Al tocar el fondo del escritorio o del teléfono.
export function volverAPantallaCompleta() {
  if (apagadaAMano || enPantallaCompleta() || !puedePantallaCompleta() || instalada()) return;
  entrar();
}

export function usePantallaCompleta() {
  const [activa, setActiva] = useState(enPantallaCompleta());
  const disponible = puedePantallaCompleta() && !instalada();

  useEffect(() => {
    const cambio = () => setActiva(enPantallaCompleta());
    document.addEventListener('fullscreenchange', cambio);
    document.addEventListener('webkitfullscreenchange', cambio);
    return () => {
      document.removeEventListener('fullscreenchange', cambio);
      document.removeEventListener('webkitfullscreenchange', cambio);
    };
  }, []);

  // Primera interacción: entra solo. Se hace una vez por visita.
  useEffect(() => {
    if (!disponible || forzadoUnaVez) return;
    const primera = () => {
      quitar();
      if (forzadoUnaVez || enPantallaCompleta()) return;
      forzadoUnaVez = true;
      entrar();
    };
    const quitar = () => {
      window.removeEventListener('pointerup', primera, true);
      window.removeEventListener('keyup', primera, true);
    };
    window.addEventListener('pointerup', primera, true);
    window.addEventListener('keyup', primera, true);
    return quitar;
  }, [disponible]);

  const alternar = () => {
    if (enPantallaCompleta()) {
      apagadaAMano = true;
      salir();
    } else {
      apagadaAMano = false;
      entrar();
    }
  };
  return { activa, disponible, alternar };
}
