import type { LucideIcon } from 'lucide-react';
import {
  Apple, Bot, Boxes, Calculator, ClipboardList, Code, Database, FileSearch, Inbox, Layers, Mail, Mic, MonitorSmartphone, Package, Palette, Receipt, Send, Sun, Bug, Cpu, FileSpreadsheet, FileText, Globe, HardDrive, Laptop, Lightbulb, MemoryStick,
  MessageSquareWarning, Rocket, ShieldCheck, Smartphone, Sparkles, Trophy, Usb, Users, Wrench,
} from 'lucide-react';

// Presentación de un proyecto: cada diapositiva tiene lo que se ve y lo que Verik dice.
// La narración es texto escrito a mano para que suene natural en voz alta.

export interface Punto {
  icon: LucideIcon;
  t: string;
  d?: string;
}

export interface Diapo {
  tipo: 'portada' | 'texto' | 'puntos' | 'etapas' | 'equipo' | 'final';
  kicker: string;
  titulo: string;
  texto?: string;
  puntos?: Punto[];
  icon?: LucideIcon;
  narracion: string;
}

// Lo que un reclutador necesita ver de un vistazo.
export interface Ficha {
  tipo: string;
  problema: string;
  solucion: string;
  resultado: string;
  tecnologias: string[];
}

export interface Presentacion {
  id: string;
  nombre: string;
  icon: LucideIcon;
  color: string;
  ficha: Ficha;
  // Repositorio de la versión de muestra en GitHub (vacío mientras no esté publicado).
  repo: string;
  // Proyecto cerrado: el código original es privado y lo que se muestra es una versión preparada para el portafolio.
  cerrado: boolean;
  // Botón principal del final y la app que abre (vacío: cierra la presentación).
  demoTexto: string;
  demoApp: string;
  diapos: Diapo[];
}

// Explicación para los proyectos cerrados.
export const NOTA_MUESTRA =
  'Es un proyecto cerrado: el código original es privado. Su versión de muestra, con datos ficticios, se publica en GitHub y da una idea base de cómo se desarrolló.';
export const NOTA_PROPIO = 'Es un proyecto propio. Su repositorio de muestra se publicará en GitHub.';

export const AUTOTEST: Presentacion = {
  id: 'autotest',
  nombre: 'Diagnóstico PC',
  icon: Laptop,
  color: '#c2334f',
  ficha: {
    tipo: 'Sistema empresarial',
    problema: 'El registro de diagnósticos de computadoras era manual, en hojas de cálculo.',
    solucion: 'Programa que automatiza las pruebas y envía cada resultado a un portal web, por técnico y por lote.',
    resultado: 'Trazabilidad del 100 % de los equipos diagnosticados, sin copiar datos a mano.',
    tecnologias: ['C# / .NET (WPF)', 'Python', 'Django', 'PostgreSQL', 'xUnit', 'Integración continua'],
  },
  repo: '',
  cerrado: true,
  demoTexto: '',
  demoApp: '',
  diapos: [
    {
      tipo: 'portada',
      kicker: 'Proyecto principal',
      titulo: 'Diagnóstico PC',
      texto: 'El diagnóstico de computadoras de un taller de reacondicionamiento, de la llegada al reporte.',
      icon: Laptop,
      narracion:
        'Este es Diagnóstico PC, el proyecto principal de Nelver. Es el sistema con el que un taller de reacondicionamiento revisa cada computadora que llega, desde que se recibe hasta que queda lista para la venta.',
    },
    {
      tipo: 'puntos',
      kicker: 'El problema',
      titulo: 'Todo se hacía a mano',
      icon: FileSpreadsheet,
      puntos: [
        { icon: FileSpreadsheet, t: 'Hojas de cálculo', d: 'Cada resultado se copiaba a mano, con errores de tipeo.' },
        { icon: Users, t: 'Un criterio por técnico', d: 'Cada uno probaba a su manera y decidía distinto.' },
        { icon: Boxes, t: 'Lotes sin conteo', d: 'Nadie sabía al momento cuántas máquinas servían.' },
        { icon: Bug, t: 'Equipos con virus', d: 'Arrancar Windows para revisar era un riesgo.' },
      ],
      narracion:
        'El problema era que todo se hacía a mano. Cada técnico probaba a su manera y anotaba el resultado en hojas de cálculo. Había errores de tipeo, criterios distintos, y la jefatura no sabía cuántas máquinas de un lote estaban buenas. Además, muchas llegaban con virus.',
    },
    {
      tipo: 'texto',
      kicker: 'La idea',
      titulo: 'Un solo sistema, de punta a punta',
      icon: Lightbulb,
      texto:
        'Nelver trabaja como técnico de producción en el taller. Vio que el cuello de botella era el registro manual y, por iniciativa propia, propuso un sistema completo: un programa hace las pruebas y envía el resultado a un servidor, donde queda ordenado por lote.',
      narracion:
        'Nelver trabaja como técnico de producción en el taller. Vio que el cuello de botella era el registro manual y, por iniciativa propia, propuso un sistema de punta a punta: un programa que hace las pruebas y envía el resultado a un servidor, donde todo queda ordenado por lote. Con la ayuda de la inteligencia artificial, lo llevaron a cabo rápido.',
    },
    {
      tipo: 'etapas',
      kicker: 'Cómo funciona',
      titulo: 'Tres etapas por cada equipo',
      puntos: [
        { icon: Usb, t: 'Segregación', d: 'Una USB lee la máquina sin abrir Windows y la anota en su lote.' },
        { icon: Laptop, t: 'WindowsTest y MacTest', d: 'Leen el hardware, guían las pruebas y dan el veredicto por reglas fijas.' },
        { icon: Globe, t: 'Portal del taller', d: 'Django recibe todo: producción, lotes con conteos y repuestos.' },
      ],
      narracion:
        'Funciona en tres etapas. Primero, Segregación: una USB lee la máquina sin abrir Windows, por si trae virus, y la anota en su lote. Después, WindowsTest en Windows, o MacTest en Mac, revisa el hardware, guía las pruebas y da el veredicto con reglas fijas. Por último, todo llega al portal del taller, hecho en Django.',
    },
    {
      tipo: 'puntos',
      kicker: 'Qué resolvió',
      titulo: 'Menos errores, más control',
      icon: Trophy,
      puntos: [
        { icon: FileText, t: 'Registro automático', d: 'El técnico ya no copia datos en hojas.' },
        { icon: ShieldCheck, t: 'Mismo criterio', d: 'El veredicto sale de reglas iguales para todos.' },
        { icon: Boxes, t: 'Conteos al momento', d: 'La jefatura ve BUENAS y CON DAÑOS de cada lote.' },
        { icon: Wrench, t: 'Reparar sin repetir', d: 'Solo se vuelve a probar lo que falló.' },
      ],
      narracion:
        'Con esto se acabó el registro a mano. El veredicto es igual para todos los técnicos, la jefatura ve al momento cuántas máquinas sirven en cada lote, y una máquina reparada solo repite la prueba que falló.',
    },
    {
      tipo: 'puntos',
      kicker: 'Cómo creció',
      titulo: 'Hoy hace mucho más',
      icon: Rocket,
      puntos: [
        { icon: Smartphone, t: 'Tarimas desde el celular', d: 'La recepción se hace con el teléfono.' },
        { icon: Sparkles, t: 'Transferencias con IA', d: 'Lee los PDF de envío a tiendas.' },
        { icon: Cpu, t: 'Serie de BIOS y placa', d: 'Reconoce el equipo aunque la etiqueta falte.' },
        { icon: MemoryStick, t: 'Componentes sueltos', d: 'Registra memorias RAM y discos SSD.' },
        { icon: HardDrive, t: 'Windows To Go', d: 'Diagnostica equipos que no tienen sistema.' },
        { icon: MessageSquareWarning, t: 'Reportar otro problema', d: 'El técnico avisa fallas fuera de la lista.' },
      ],
      narracion:
        'El sistema siguió creciendo. Hoy recibe tarimas desde el celular, lee con inteligencia artificial los documentos de transferencia a tiendas, reconoce cada equipo por la serie del BIOS y de la placa, registra memorias y discos sueltos, y diagnostica máquinas sin sistema con Windows To Go. Cada cambio pasa por pruebas automáticas y se instala solo en el taller.',
    },
    {
      tipo: 'equipo',
      kicker: 'Qué se construyó',
      titulo: 'Las piezas del sistema',
      puntos: [
        { icon: Usb, t: 'Segregación', d: 'USB de arranque que identifica cada equipo sin abrir Windows y lo asigna a su lote.' },
        { icon: Laptop, t: 'WindowsTest', d: 'Programa para Windows que guía las pruebas y calcula el veredicto con reglas fijas.' },
        { icon: Apple, t: 'MacTest', d: 'La versión para Mac, con lo propio de Apple, como el bloqueo de iCloud.' },
        { icon: Globe, t: 'Portal del taller', d: 'Panel web que recibe los resultados: lotes, conteos y repuestos.' },
      ],
      texto: 'C# · .NET · WPF · Python · Django · PostgreSQL · API REST · xUnit · Integración continua · Claude Code',
      narracion:
        'El sistema tiene cuatro piezas: Segregación, la USB que identifica cada equipo; WindowsTest, el programa para Windows; MacTest, su versión para Mac; y el portal web del taller, donde llega toda la información.',
    },
    {
      tipo: 'final',
      kicker: 'Código',
      titulo: 'Versión de muestra',
      narracion:
        'Eso es Diagnóstico PC. Es un proyecto cerrado y su código original es privado. Su versión de muestra, con datos ficticios, se publica en GitHub y da una idea base de cómo se desarrolló.',
    },
  ],
};

export const VERIK: Presentacion = {
  id: 'verik',
  nombre: 'Verik',
  icon: Bot,
  color: '#7c5cff',
  ficha: {
    tipo: 'Asistente con IA',
    problema: 'Un portafolio es estático: hay que buscar la información y pedir el CV por aparte.',
    solucion: 'Asistente que conversa por voz o texto, explica los proyectos y envía el CV por correo o WhatsApp.',
    resultado: 'Atiende a cualquier hora y entrega el CV en segundos, sin que Nelver intervenga.',
    tecnologias: ['Claude API (tool use)', 'Node.js', 'Express', 'React', 'Web Speech API', 'Nodemailer', 'API de WhatsApp'],
  },
  repo: '',
  cerrado: false,
  demoTexto: 'Hablar con Verik',
  demoApp: 'asistente',
  diapos: [
    {
      tipo: 'portada',
      kicker: 'Asistente con IA',
      titulo: 'Verik',
      texto: 'El asistente que te recibe en este portafolio.',
      icon: Bot,
      narracion: 'Este proyecto soy yo. Me llamo Verik y soy el asistente de este portafolio: converso contigo, te explico los proyectos de Nelver y te envío su CV.',
    },
    {
      tipo: 'puntos',
      kicker: 'El problema',
      titulo: 'Un portafolio no conversa',
      icon: FileSearch,
      puntos: [
        { icon: FileSearch, t: 'Hay que buscar', d: 'El visitante revisa página por página para encontrar lo que necesita.' },
        { icon: Inbox, t: 'El CV se pide aparte', d: 'Hay que escribir, esperar respuesta y recibir el archivo.' },
        { icon: Sun, t: 'Solo en horario', d: 'Nadie responde de madrugada ni el fin de semana.' },
      ],
      narracion: 'Un portafolio normal no conversa. El visitante tiene que buscar la información por su cuenta, y si quiere el CV tiene que pedirlo y esperar.',
    },
    {
      tipo: 'etapas',
      kicker: 'Cómo funciona',
      titulo: 'Escucha, piensa y actúa',
      puntos: [
        { icon: Mic, t: 'Escucha', d: 'Recibe la pregunta por voz o por texto, desde el navegador.' },
        { icon: Bot, t: 'Responde', d: 'Un modelo de Claude contesta con la información real del CV.' },
        { icon: Send, t: 'Actúa', d: 'Prepara el envío del CV y lo manda por correo o WhatsApp al confirmar.' },
      ],
      narracion: 'Funciona en tres pasos. Escucho tu pregunta, por voz o por texto. Respondo con un modelo de Claude que solo usa la información real del CV. Y si me lo pides, preparo el envío del CV por correo o WhatsApp, y lo mando cuando confirmas.',
    },
    {
      tipo: 'puntos',
      kicker: 'Cuidados',
      titulo: 'Seguro y barato de mantener',
      icon: ShieldCheck,
      puntos: [
        { icon: ShieldCheck, t: 'Confirmación', d: 'Nunca envía nada sin que el visitante lo apruebe.' },
        { icon: Layers, t: 'Límites por visitante', d: 'Topes de mensajes y de envíos para evitar abuso.' },
        { icon: Database, t: 'Llaves en el servidor', d: 'Ninguna clave viaja al navegador.' },
        { icon: Calculator, t: 'Costo mínimo', d: 'Un modelo rápido y económico para cada respuesta.' },
      ],
      narracion: 'También está pensado para ser seguro. Nunca envío nada sin tu confirmación, hay límites por visitante para evitar abuso, y las claves se quedan en el servidor. Cada respuesta cuesta una fracción de centavo.',
    },
    {
      tipo: 'final',
      kicker: 'Ahora te toca',
      titulo: 'Pregúntame algo',
      texto: 'Puedes escribirme o hablarme. Si quieres el CV, pídemelo y te lo envío.',
      narracion: 'Ahora te toca a ti. Pregúntame lo que quieras sobre Nelver, o pídeme su CV.',
    },
  ],
};

export const PORTAFOLIO: Presentacion = {
  id: 'portafolio',
  nombre: 'Este portafolio',
  icon: MonitorSmartphone,
  color: '#2563eb',
  ficha: {
    tipo: 'Desarrollo web',
    problema: 'Un CV en PDF no muestra cómo trabaja un desarrollador.',
    solucion: 'Un escritorio tipo Windows en la computadora y un teléfono tipo Android en el celular, con la presentación de cada proyecto.',
    resultado: 'Un solo sitio que se adapta a cada pantalla y muestra cada proyecto con su presentación y su código.',
    tecnologias: ['React', 'TypeScript', 'Vite', 'Three.js', 'Zustand', 'Node.js', 'Docker'],
  },
  repo: '',
  cerrado: false,
  demoTexto: 'Explorar el escritorio',
  demoApp: '',
  diapos: [
    {
      tipo: 'portada',
      kicker: 'Desarrollo web',
      titulo: 'Este portafolio',
      texto: 'Un sistema operativo de mentira para mostrar proyectos de verdad.',
      icon: MonitorSmartphone,
      narracion: 'Este proyecto es el sitio donde estás ahora. Nelver lo diseñó como un sistema operativo de mentira para mostrar proyectos de verdad.',
    },
    {
      tipo: 'texto',
      kicker: 'El problema',
      titulo: 'Un PDF no enseña cómo trabajas',
      icon: FileText,
      texto: 'Un CV dice qué hiciste, pero no deja ver los sistemas funcionando. Y los proyectos de empresa no se pueden publicar tal cual.',
      narracion: 'Un CV dice qué hiciste, pero no deja ver los sistemas funcionando. Además, los proyectos de empresa no se pueden publicar tal como son.',
    },
    {
      tipo: 'puntos',
      kicker: 'La solución',
      titulo: 'Un escritorio para cada pantalla',
      icon: MonitorSmartphone,
      puntos: [
        { icon: Layers, t: 'Ventanas tipo Windows', d: 'Se mueven, se maximizan y viven en una barra de tareas.' },
        { icon: MonitorSmartphone, t: 'Teléfono tipo Android', d: 'En el celular cambia a pantalla de inicio, carpetas y notificaciones.' },
        { icon: Sun, t: 'Fondo vivo', d: 'Sigue la hora, el clima real y las fechas especiales de Costa Rica.' },
        { icon: Code, t: 'Proyectos automáticos', d: 'Cada proyecto que Nelver publica en GitHub aparece solo en la carpeta Proyectos.' },
      ],
      narracion: 'En la computadora es un escritorio con ventanas, y en el celular se convierte en un teléfono con carpetas y notificaciones. El fondo sigue la hora, el clima y las fechas de Costa Rica, y cada proyecto que Nelver publica en GitHub aparece solo en la carpeta Proyectos.',
    },
    {
      tipo: 'puntos',
      kicker: 'Detalles técnicos',
      titulo: 'Rápido y fácil de mantener',
      icon: Palette,
      puntos: [
        { icon: Package, t: 'Carga por partes', d: 'Cada ventana se descarga solo cuando se abre.' },
        { icon: Database, t: 'Un servidor pequeño', d: 'Node.js sirve el sitio y la API de Verik.' },
        { icon: Layers, t: 'Despliegue automático', d: 'Docker y Dokploy publican cada cambio.' },
      ],
      narracion: 'Para que cargue rápido, cada ventana se descarga solo cuando se abre. Un servidor pequeño en Node atiende el sitio y a mí, y cada cambio se publica solo con Docker.',
    },
    {
      tipo: 'final',
      kicker: 'Ya estás dentro',
      titulo: 'Explóralo a tu ritmo',
      texto: 'Abre las carpetas, mueve las ventanas y prueba los proyectos.',
      narracion: 'Ya estás dentro del proyecto. Explóralo a tu ritmo.',
    },
  ],
};

export const INVENTARIO: Presentacion = {
  id: 'inventario',
  nombre: 'Madenet',
  icon: Package,
  color: '#1b3c5e',
  ficha: {
    tipo: 'Sistema de escritorio',
    problema: 'Un taller de ventanas de aluminio y vidrio cotizaba a mano, pieza por pieza, y llevaba el inventario por aparte.',
    solucion: 'Programa que arma la cotización de una ventana a partir de sus medidas, lleva el inventario y factura.',
    resultado: 'Una cotización con desglose de aluminio, accesorios y vidrio sale con un clic.',
    tecnologias: ['VB.NET', 'WinForms', 'PostgreSQL', 'Django'],
  },
  repo: '',
  cerrado: true,
  demoTexto: '',
  demoApp: '',
  diapos: [
    {
      tipo: 'portada',
      kicker: 'Sistema de escritorio',
      titulo: 'Madenet',
      texto: 'Cotizador de ventanas de aluminio y vidrio, con inventario y facturación.',
      icon: Package,
      narracion: 'Madenet es un cotizador de ventanas de aluminio y vidrio, con inventario y facturación, desarrollado durante la práctica profesional de Nelver para un taller de ventanas.',
    },
    {
      tipo: 'puntos',
      kicker: 'El problema',
      titulo: 'Cotizar pieza por pieza',
      icon: ClipboardList,
      puntos: [
        { icon: Calculator, t: 'Cálculo a mano', d: 'Cada ventana se calculaba perfil por perfil con calculadora.' },
        { icon: FileSearch, t: 'Listas de precios', d: 'Los precios de aluminio, accesorios y vidrio se buscaban por aparte.' },
        { icon: ClipboardList, t: 'Inventario aparte', d: 'No había forma rápida de saber qué quedaba en bodega.' },
      ],
      narracion: 'Antes, cada cotización se armaba a mano: se buscaba el precio de cada perfil, accesorio y vidrio y se sumaba con calculadora, mientras el inventario se llevaba por aparte.',
    },
    {
      tipo: 'etapas',
      kicker: 'Cómo funciona',
      titulo: 'De las medidas a la cotización',
      puntos: [
        { icon: Layers, t: 'Medidas', d: 'Se elige el tipo de ventana, la línea y el color, y se escriben ancho y alto.' },
        { icon: Calculator, t: 'Cálculo', d: 'Calcula perfiles, accesorios y vidrio, con utilidad, descuento e IVA.' },
        { icon: Receipt, t: 'Documento', d: 'Guarda la cotización y la abre lista para imprimir; al facturar, descuenta existencias.' },
      ],
      narracion: 'Se elige el tipo de ventana, la línea de perfiles y el color, y se escriben las medidas. Madenet calcula cuánto aluminio, cuántos accesorios y cuánto vidrio lleva, aplica utilidad, descuento e impuesto, y deja la cotización lista para imprimir.',
    },
    {
      tipo: 'puntos',
      kicker: 'Qué se construyó',
      titulo: 'Las piezas del sistema',
      icon: Boxes,
      puntos: [
        { icon: Laptop, t: 'Programa de escritorio', d: 'VB.NET con WinForms: cotizador, facturador, inventarios y usuarios con roles.' },
        { icon: Database, t: 'Base de datos', d: 'PostgreSQL compartida entre el programa y la web.' },
        { icon: Globe, t: 'Web', d: 'Django: panel de administración y cotizaciones, facturas y reportes imprimibles.' },
      ],
      narracion: 'El sistema tiene un programa de escritorio en VB.NET, una base de datos PostgreSQL y una parte web en Django para administrar los datos e imprimir documentos.',
    },
    {
      tipo: 'final',
      kicker: 'Código',
      titulo: 'Versión de muestra',
      narracion: 'Es un proyecto cerrado. Su versión de muestra, sin datos de la empresa y con datos ficticios, se publica en GitHub.',
    },
  ],
};

export const PRESENTACIONES: Presentacion[] = [AUTOTEST, VERIK, PORTAFOLIO, INVENTARIO];
