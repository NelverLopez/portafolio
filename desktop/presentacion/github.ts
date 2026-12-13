import { create } from 'zustand';
import {
  Bot, Boxes, ChartBar, Code, Database, FileText, Globe, Laptop, MonitorSmartphone, Package, Server, ShoppingCart, Smartphone,
  Wrench, Zap, type LucideIcon,
} from 'lucide-react';
import { PRESENTACIONES, type Diapo, type Presentacion } from './diapos';
import { registrarApps } from '../apps';

// Proyectos que llegan solos desde GitHub (repos de NelverLopez con portafolio.json).
// Si el id coincide con un proyecto fijo (por ejemplo «diagnostico»), solo le pone su enlace a GitHub;
// si es nuevo, se arma su ficha y su presentación con lo que dice el portafolio.json.

export interface ProyectoGitHub {
  id: string;
  repo: string;
  nombre: string;
  tipo: string;
  cerrado: boolean;
  color: string;
  icono: string;
  problema: string;
  solucion: string;
  resultado: string;
  tecnologias: string[];
  diapositivas: { titulo: string; etiqueta: string; texto: string; narracion: string; puntos: { titulo: string; texto: string }[] }[];
}

const ICONOS: Record<string, LucideIcon> = {
  bot: Bot, ia: Bot, web: Globe, globe: Globe, laptop: Laptop, escritorio: Laptop, movil: Smartphone, celular: Smartphone,
  smartphone: Smartphone, datos: Database, database: Database, servidor: Server, server: Server, inventario: Package,
  package: Package, tienda: ShoppingCart, ventas: ShoppingCart, reportes: ChartBar, chart: ChartBar, documentos: FileText,
  herramienta: Wrench, automatizacion: Zap, zap: Zap, sistema: Boxes, portafolio: MonitorSmartphone, codigo: Code, code: Code,
};
const icono = (n: string) => ICONOS[n.toLowerCase()] ?? Code;

function construir(g: ProyectoGitHub): Presentacion {
  const I = icono(g.icono);
  const diapos: Diapo[] = [
    { tipo: 'portada', kicker: g.tipo, titulo: g.nombre, texto: g.solucion, icon: I, narracion: `${g.nombre}. ${g.solucion}` },
  ];
  if (g.problema) diapos.push({ tipo: 'texto', kicker: 'El problema', titulo: 'Qué había que resolver', texto: g.problema, icon: I, narracion: g.problema });
  if (g.diapositivas.length) {
    g.diapositivas.forEach((d) =>
      diapos.push({
        tipo: d.puntos.length ? 'puntos' : 'texto',
        kicker: d.etiqueta || g.nombre,
        titulo: d.titulo,
        texto: d.texto || undefined,
        icon: I,
        puntos: d.puntos.length ? d.puntos.map((p) => ({ icon: I, t: p.titulo, d: p.texto })) : undefined,
        narracion: d.narracion || [d.titulo, d.texto, ...d.puntos.map((p) => `${p.titulo}: ${p.texto}`)].filter(Boolean).join('. '),
      }),
    );
  } else {
    diapos.push({ tipo: 'texto', kicker: 'La solución', titulo: 'Qué se construyó', texto: g.solucion, icon: I, narracion: g.solucion });
  }
  if (g.resultado) diapos.push({ tipo: 'texto', kicker: 'El resultado', titulo: 'Qué se logró', texto: g.resultado, icon: I, narracion: g.resultado });
  if (g.tecnologias.length)
    diapos.push({
      tipo: 'equipo',
      kicker: 'Tecnologías',
      titulo: 'Con qué se hizo',
      texto: g.tecnologias.join(' · '),
      narracion: `Se construyó con ${g.tecnologias.slice(0, -1).join(', ')}${g.tecnologias.length > 1 ? ' y ' : ''}${g.tecnologias[g.tecnologias.length - 1]}.`,
    });
  diapos.push({
    tipo: 'final',
    kicker: 'Código',
    titulo: 'Míralo en GitHub',
    narracion: g.cerrado
      ? 'Es un proyecto cerrado. En GitHub está su versión de muestra, con datos ficticios, que da una idea base de cómo se desarrolló.'
      : 'Su código está en GitHub.',
  });
  return {
    id: g.id,
    nombre: g.nombre,
    icon: I,
    color: g.color,
    ficha: { tipo: g.tipo, problema: g.problema, solucion: g.solucion, resultado: g.resultado, tecnologias: g.tecnologias },
    repo: g.repo,
    cerrado: g.cerrado,
    demoTexto: '',
    demoApp: '',
    diapos,
  };
}

interface Proyectos {
  lista: Presentacion[];
  cargado: boolean;
  cargar: () => Promise<void>;
}

export const useProyectos = create<Proyectos>((set, get) => ({
  lista: PRESENTACIONES,
  cargado: false,
  cargar: async () => {
    if (get().cargado) return;
    set({ cargado: true });
    try {
      const r = await fetch('/api/proyectos');
      if (!r.ok) return;
      const { proyectos } = (await r.json()) as { proyectos: ProyectoGitHub[] };
      const lista = PRESENTACIONES.map((p) => {
        const g = proyectos.find((x) => x.id === p.id);
        return g ? { ...p, repo: g.repo } : p;
      });
      const nuevos = proyectos.filter((g) => !PRESENTACIONES.some((p) => p.id === g.id)).map(construir);
      registrarApps(
        nuevos.map((p) => ({ id: 'pres-' + p.id, title: `${p.nombre} — Presentación`, label: p.nombre, icon: p.icon, color: p.color, w: 1000, h: 660, onDesktop: false })),
      );
      set({ lista: [...lista, ...nuevos] });
    } catch {
      /* sin GitHub: quedan los proyectos fijos */
    }
  },
}));

export const getPresentacion = (id: string) => useProyectos.getState().lista.find((p) => p.id === id);
