import type { LucideIcon } from 'lucide-react';
import { VerikIcono } from './VerikCara';
import { Bot, MessagesSquare, FileText, FolderKanban, MonitorSmartphone, Package, Laptop, Mail, Inbox, Smile } from 'lucide-react';

export interface AppDef {
  id: string;
  title: string;
  label: string;
  icon: LucideIcon;
  color: string;
  w: number;
  h: number;
  onDesktop: boolean;
}

export const APPS: AppDef[] = [
  { id: 'bienvenida', title: 'Bienvenida', label: 'Bienvenida', icon: Smile, color: '#7c5cff', w: 520, h: 430, onDesktop: false },
  { id: 'proyectos', title: 'Proyectos', label: 'Proyectos', icon: FolderKanban, color: '#d97706', w: 940, h: 660, onDesktop: true },
  { id: 'pres-diagnostico', title: 'Diagnóstico PC — Presentación', label: 'Diagnóstico PC', icon: Laptop, color: '#c2334f', w: 1000, h: 660, onDesktop: false },
  { id: 'pres-verik', title: 'Verik — Presentación', label: 'Verik (proyecto)', icon: Bot, color: '#7c5cff', w: 1000, h: 660, onDesktop: false },
  { id: 'pres-portafolio', title: 'Este portafolio — Presentación', label: 'Portafolio', icon: MonitorSmartphone, color: '#2563eb', w: 1000, h: 660, onDesktop: false },
  { id: 'pres-inventario', title: 'Madenet — Presentación', label: 'Madenet', icon: Package, color: '#1b3c5e', w: 1000, h: 660, onDesktop: false },
  { id: 'cv', title: 'CV.exe', label: 'CV', icon: FileText, color: '#4a5568', w: 860, h: 620, onDesktop: true },
  { id: 'asistente', title: 'Verik · asistente de Nelver', label: 'Verik', icon: VerikIcono, color: '#6d4aff', w: 420, h: 540, onDesktop: true },
  { id: 'chat-vivo', title: 'Chat con Nelver', label: 'Chat en vivo', icon: MessagesSquare, color: '#229ed9', w: 420, h: 560, onDesktop: true },
  { id: 'recibir-cv', title: 'Recibir CV', label: 'Recibir CV', icon: Inbox, color: '#0f9f6e', w: 440, h: 500, onDesktop: true },
  { id: 'contacto', title: 'Contacto', label: 'Contacto', icon: Mail, color: '#d94b3d', w: 420, h: 360, onDesktop: true },
];

export const getApp = (id: string) => APPS.find((a) => a.id === id);

// Proyectos que llegan solos desde GitHub: se registran al cargar para poder abrirlos en ventanas.
export function registrarApps(nuevas: AppDef[]) {
  for (const a of nuevas) {
    const i = APPS.findIndex((x) => x.id === a.id);
    if (i >= 0) APPS[i] = a;
    else APPS.push(a);
  }
}
