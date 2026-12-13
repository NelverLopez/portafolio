import React, { useEffect, useState } from 'react';
import { Github, Inbox, Mail, MessageCircle, Send } from 'lucide-react';
import { ENLACES, FRASE, INITIAL_CV_DATA } from '../constants';
import { entrar, enPantallaCompleta, puedePantallaCompleta } from './fullscreen';
import { useGuia } from './guia';
import { useDesktop } from './store';

// Pantalla de arranque: el toque o clic para entrar es el que permite abrir la pantalla completa
// (los navegadores no la dejan abrir sola al cargar). Se muestra una vez por visita.

const CLAVE = 'nl-intro-vista';

function debeMostrarse() {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.get('intro') === '0') return false;
    return sessionStorage.getItem(CLAVE) !== '1';
  } catch {
    return true;
  }
}

const Intro: React.FC<{ mobile: boolean }> = ({ mobile }) => {
  const [visible, setVisible] = useState(debeMostrarse);
  const [saliendo, setSaliendo] = useState(false);
  const [contacto, setContacto] = useState(false);
  const [ahora, setAhora] = useState(() => new Date());

  // La hora de la pantalla de bloqueo avanza como en un sistema de verdad.
  useEffect(() => {
    const t = setInterval(() => setAhora(new Date()), 15e3);
    return () => clearInterval(t);
  }, []);

  // Sin pantalla de entrada (ya se vio en esta visita), Verik puede saludar de una vez.
  useEffect(() => {
    if (!visible) useGuia.getState().setIntroLista();
  }, [visible]);

  // Mientras está bloqueado, detrás solo se ve el fondo: las ventanas aparecen al entrar.
  useEffect(() => {
    document.body.classList.toggle('in-bloqueado', visible && !saliendo);
    return () => document.body.classList.remove('in-bloqueado');
  }, [visible, saliendo]);

  if (!visible) return null;

  const pasar = () => {
    if (saliendo) return;
    if (puedePantallaCompleta() && !enPantallaCompleta()) entrar();
    try {
      sessionStorage.setItem(CLAVE, '1');
    } catch {
      /* sin almacenamiento: se mostrará en la próxima visita */
    }
    setSaliendo(true);
    setTimeout(() => setVisible(false), 520);
  };

  // Entra al portafolio y abre el buzón para recibir el CV por correo o WhatsApp.
  const enviarCv = () => {
    useGuia.getState().cerrarSaludo();
    pasar();
    if (mobile) {
      try {
        window.history.pushState({ app: 'recibir-cv' }, '');
      } catch {
        /* sin historial */
      }
    }
    useDesktop.getState().openApp('recibir-cv');
  };

  const c = INITIAL_CV_DATA;
  return (
    <div
      className={'in-root' + (saliendo ? ' in-saliendo' : '')}
      role="button"
      tabIndex={0}
      aria-label="Entrar al portafolio"
      onClick={pasar}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          pasar();
        }
      }}
      ref={(el) => el?.focus({ preventScroll: true })}
    >
      <div className="in-hora" aria-hidden="true">
        <span className="in-reloj">
          {new Intl.DateTimeFormat('es-CR', { hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(ahora).filter((p) => p.type === 'hour' || p.type === 'minute' || (p.type === 'literal' && p.value === ':')).map((p) => p.value).join('')}
        </span>
        <span className="in-fecha">{ahora.toLocaleDateString('es-CR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      </div>

      <div className="in-cuenta">
        <h1 className="in-nombre">{c.name}</h1>
        <p className="in-titulo">{FRASE}</p>
        {/* Lo esencial sin tener que entrar: el CV y el contacto. No pasan al escritorio. */}
        <div className="in-acciones" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <button className="in-btn in-btn-primario" onClick={enviarCv}><Inbox size={16} /> Enviar CV</button>
          <button className="in-btn" aria-expanded={contacto} onClick={() => setContacto((v) => !v)}><Send size={16} /> Contactar</button>
        </div>
        {contacto && (
          <div className="in-contacto" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
            <a className="in-chip" href={ENLACES.correo}><Mail size={15} /> {c.contact.email}</a>
            <a className="in-chip" href={ENLACES.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a>
            <a className="in-chip" href={ENLACES.github} target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a>
          </div>
        )}
        <p className="in-tocar">{mobile ? 'Toca la pantalla para entrar' : 'Haz clic o presiona Enter para entrar al escritorio'}</p>
      </div>
    </div>
  );
};

export default Intro;
