import { CVData } from './types';

export const INITIAL_CV_DATA: CVData = {
  name: "Nelver López Granados",
  title: "Ingeniero en Sistemas",
  contact: {
    location: "Alajuela, Costa Rica",
    phone: "7017-2981",
    email: "nelverlopez.e.e@gmail.com",
    github: "https://github.com/NelverLopez",
    cedula: ""
  },
  profileSummary: "Ingeniero en Sistemas con más de 3 años de experiencia diseñando, desarrollando e implementando soluciones de automatización e Inteligencia Artificial generativa aplicadas a procesos de negocio. Construyo agentes y asistentes con LLMs (Claude, OpenAI, Gemini), flujos de automatización end-to-end que integran APIs REST, bases de datos SQL y herramientas de oficina, y aplicaciones empresariales en Python y C# / .NET. Cuento además con experiencia en soporte técnico de TI (hardware, software, redes y servidores). Levanto requerimientos con usuarios técnicos y de negocio, documento las soluciones y aseguro su calidad con pruebas.",
  education: [
    {
      degree: "Bachillerato en Ingeniería de Sistemas",
      institution: "Universidad de Ciencias Empresariales (UCEM)",
      date: "2023"
    }
  ],
  experience: [
    {
      title: "Técnico de Producción",
      company: "Extreamtech Outlet · Heredia",
      period: "Ago 2026 - Actualidad",
      description: [
        "Diagnóstico, reparación y mantenimiento de computadoras y laptops: hardware, sistemas operativos y software.",
        "Por iniciativa propia, vi que el registro de diagnósticos era manual y propuse un sistema para digitalizarlo.",
        "Lo construí junto a un compañero, apoyándome en IA (Claude Code) para avanzar rápido: una aplicación en C# / .NET que automatiza las pruebas y un panel web en Django con PostgreSQL, con trazabilidad por técnico y por lote.",
        "Pruebas automatizadas (xUnit), integración continua y actualizaciones automáticas a las estaciones del taller."
      ]
    },
    {
      title: "Desarrollador de Automatización e IA (Freelance)",
      company: "Servicios independientes a empresas",
      period: "2023 - 2026",
      description: [
        "Agentes y asistentes de IA con LLMs (Claude, OpenAI, Gemini) que responden consultas sobre documentos de la empresa (RAG con LangChain, FAISS y pgvector).",
        "Automatización de procesos de negocio end-to-end conectando APIs REST, bases de datos, hojas de cálculo, correo y servicios en la nube, con flujos en Python y n8n.",
        "Aplicaciones web empresariales con Python (Django, Flask), React y Node.js; bases de datos PostgreSQL y SQL Server.",
        "Soporte técnico de TI remoto y en sitio: equipos, Microsoft 365, redes LAN/WAN, routers y servidores Linux."
      ]
    },
    {
      title: "Desarrollador de Sistema Interno y Soporte TI",
      company: "Práctica profesional, empresa PyME",
      period: "Ene 2022 - Ene 2023",
      description: [
        "Desarrollé Madenet, un cotizador de ventanas con inventario y facturación (VB.NET, PostgreSQL y Django) que reemplazó el cálculo a mano, desde el levantamiento de requerimientos hasta su puesta en marcha.",
        "Soporte técnico a usuarios, redes LAN/WAN, routers e impresoras; respaldos automatizados en Linux."
      ]
    }
  ],
  skills: [
    { category: "IA generativa", list: ["Agentes con LLMs (Claude, OpenAI, Gemini)", "RAG", "LangChain", "Prompt engineering", "Claude Code"] },
    { category: "Automatización", list: ["Flujos end-to-end", "APIs REST y webhooks", "n8n", "Python", "Reportes automáticos"] },
    { category: "Desarrollo", list: ["Python", "C# / .NET", "VB.NET", "JavaScript / TypeScript", "Django", "Flask", "React", "Node.js"] },
    { category: "Datos", list: ["SQL", "PostgreSQL", "SQL Server", "MySQL", "Modelado relacional"] },
    { category: "Soporte TI", list: ["Hardware y software", "Windows", "Linux", "Redes LAN/WAN", "Servidores"] },
    { category: "Herramientas y calidad", list: ["Git / GitHub", "Docker", "Google Cloud", "Microsoft 365", "Pruebas unitarias", "Integración continua", "Scrum"] },
    { category: "Idiomas", list: ["Español — Nativo", "Inglés — Lectura técnica (B1)"] }
  ]
};

// Lo que se ve primero: frase corta, sobre mí y enlaces de contacto.
export const FRASE = "Ingeniero en Sistemas especializado en desarrollo de software y automatización de procesos.";
export const SOBRE_MI = "Ingeniero en Sistemas con experiencia en desarrollo de aplicaciones, automatización de procesos y soporte técnico de TI. Me enfoco en entender cada necesidad y convertirla en soluciones prácticas, estables y fáciles de usar, apoyándome en herramientas de IA para trabajar con mayor rapidez y calidad. Busco nuevos retos que me permitan seguir creciendo y aportar valor a cada equipo.";
export const ENLACES = {
  cvPdf: "/assets/pdfcv/NelverLopezCV.pdf",
  correo: "mailto:nelverlopez.e.e@gmail.com?subject=" + encodeURIComponent("Contacto desde nelverlopez.com"),
  whatsapp: "https://wa.me/50670172981?text=" + encodeURIComponent("Hola Nelver, vi tu portafolio en nelverlopez.com."),
  github: "https://github.com/NelverLopez",
  // Pendiente: Nelver pasa el enlace de su perfil.
  linkedin: "",
};
