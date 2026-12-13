import express from 'express';
import { env } from './correo.js';

// Proyectos automáticos desde GitHub.
// Todo repositorio público de la cuenta de presentación (NelverLopez) que tenga un archivo `portafolio.json`
// en su rama principal aparece solo en la carpeta Proyectos del sitio, con su presentación y su botón a GitHub.
// También sirve un repositorio que reúne varios proyectos: cada `proyectos/<nombre>/portafolio.json`
// cuenta como un proyecto aparte y su botón lleva a esa carpeta.
// Se revisa cada 30 minutos.
//
// Variables (opcionales):
//   PORTAFOLIO_GITHUB_USUARIO  cuenta a revisar (por defecto NelverLopez)
//   GITHUB_TOKEN               token de solo lectura, sube el límite de consultas de GitHub

const usuario = () => env('PORTAFOLIO_GITHUB_USUARIO', 'NelverLopez');
const DURA_MS = 30 * 60e3;
let cache = { ts: 0, datos: null, error: '' };

const texto = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const lista = (v, max, largo) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.trim().slice(0, largo)).filter(Boolean).slice(0, max) : []);
const COLOR = /^#[0-9a-fA-F]{6}$/;
const ID = /^[a-z0-9-]{2,40}$/;

// Lo que venga del portafolio.json se limpia: solo texto con largo máximo, sin HTML ni campos raros.
function normalizar(repo, json, carpeta = '') {
  const base = carpeta ? carpeta.split('/').pop() : repo.name;
  const id = ID.test(json.id || '') ? json.id : base.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 40);
  const diapositivas = (Array.isArray(json.diapositivas) ? json.diapositivas : []).slice(0, 10).map((d) => ({
    titulo: texto(d?.titulo, 80),
    etiqueta: texto(d?.etiqueta, 40),
    texto: texto(d?.texto, 600),
    narracion: texto(d?.narracion, 700),
    puntos: (Array.isArray(d?.puntos) ? d.puntos : []).slice(0, 6).map((p) => ({ titulo: texto(p?.titulo, 60), texto: texto(p?.texto, 160) })).filter((p) => p.titulo),
  })).filter((d) => d.titulo);
  return {
    id,
    repo: carpeta ? `${repo.html_url}/tree/${repo.default_branch}/${carpeta}` : repo.html_url,
    nombre: texto(json.nombre, 60) || base,
    tipo: texto(json.tipo, 40) || 'Proyecto',
    cerrado: json.cerrado === true,
    color: COLOR.test(json.color || '') ? json.color : '#2563eb',
    icono: texto(json.icono, 30),
    problema: texto(json.problema, 300),
    solucion: texto(json.solucion, 300) || texto(repo.description, 300),
    resultado: texto(json.resultado, 300),
    tecnologias: lista(json.tecnologias, 12, 30),
    diapositivas,
    orden: Number.isFinite(json.orden) ? json.orden : 100,
    actualizado: repo.pushed_at,
  };
}

// Dónde hay un portafolio.json: en la raíz o en proyectos/<nombre>/. Si el árbol no se puede leer, se prueba la raíz.
const RUTA = /^(portafolio\.json|proyectos\/[^/]+\/portafolio\.json)$/;
async function rutasPortafolio(repo, cabeceras) {
  try {
    const r = await fetch(`https://api.github.com/repos/${repo.full_name}/git/trees/${encodeURIComponent(repo.default_branch)}?recursive=1`, {
      headers: cabeceras,
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(`árbol ${r.status}`);
    const rutas = ((await r.json()).tree || []).filter((x) => x.type === 'blob' && RUTA.test(x.path)).map((x) => x.path);
    return rutas.slice(0, 20);
  } catch {
    return ['portafolio.json'];
  }
}

async function consultar() {
  const cabeceras = { 'user-agent': 'nelverlopez.com', accept: 'application/vnd.github+json' };
  const tk = env('GITHUB_TOKEN');
  if (tk) cabeceras.authorization = `Bearer ${tk}`;
  const r = await fetch(`https://api.github.com/users/${encodeURIComponent(usuario())}/repos?per_page=100&sort=pushed`, {
    headers: cabeceras,
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`GitHub ${r.status}`);
  const repos = (await r.json()).filter((x) => !x.fork && !x.archived && !x.private);
  const proyectos = [];
  await Promise.all(
    repos.slice(0, 40).map(async (repo) => {
      try {
        for (const ruta of await rutasPortafolio(repo, cabeceras)) {
          const rr = await fetch(`https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/${ruta}`, {
            signal: AbortSignal.timeout(6000),
          });
          if (!rr.ok) continue;
          const carpeta = ruta.includes('/') ? ruta.slice(0, ruta.lastIndexOf('/')) : '';
          try {
            proyectos.push(normalizar(repo, JSON.parse(await rr.text()), carpeta));
          } catch (e) {
            console.error(`[proyectos] ${repo.name}/${ruta}: ${e.message}`);
          }
        }
      } catch (e) {
        console.error(`[proyectos] ${repo.name}: ${e.message}`);
      }
    }),
  );
  proyectos.sort((a, b) => a.orden - b.orden || String(b.actualizado).localeCompare(String(a.actualizado)));
  return { usuario: usuario(), proyectos };
}

export async function obtenerProyectos() {
  if (!cache.datos || Date.now() - cache.ts > DURA_MS) {
    try {
      cache = { ts: Date.now(), datos: await consultar(), error: '' };
      console.log(`[proyectos] ${cache.datos.proyectos.length} desde GitHub`);
    } catch (e) {
      // Si GitHub falla se sigue mostrando lo último que se tenía.
      console.error('[proyectos]', e.message);
      cache = { ...cache, ts: Date.now() - DURA_MS + 5 * 60e3, error: e.message };
    }
  }
  return cache.datos || { usuario: usuario(), proyectos: [] };
}

// Resumen para que Verik también conozca los proyectos publicados.
export function resumenProyectos() {
  const p = cache.datos?.proyectos || [];
  if (!p.length) return '';
  return (
    '\nProyectos publicados en GitHub (aparecen solos en la carpeta Proyectos):\n' +
    p.map((x) => `- ${x.nombre} (${x.tipo}${x.cerrado ? ', versión de muestra de un proyecto cerrado' : ''}): ${x.solucion} Código: ${x.repo}`).join('\n')
  );
}

export function rutasProyectos() {
  const r = express.Router();
  r.get('/proyectos', async (req, res) => {
    res.set('cache-control', 'public, max-age=120').json(await obtenerProyectos());
  });
  return r;
}

// Se carga al arrancar para que Verik ya los conozca.
export const precargarProyectos = () => obtenerProyectos().catch(() => undefined);
