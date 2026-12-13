import express from 'express';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { rutasVerik } from './verik.js';
import { iniciarTelegram, rutasTelegram } from './telegram.js';
import { rutaPdf } from './correo.js';
import { rutasClima } from './clima.js';
import { precargarProyectos, rutasProyectos } from './proyectos.js';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
// Detrás de Traefik (Dokploy): la IP real del visitante viene en X-Forwarded-For.
app.set('trust proxy', 1);
app.use(cors());

// API de Verik y envío del CV
app.use('/api', rutasVerik());
// Bot de Telegram: avisos a Nelver, chat en vivo y CV por Telegram
app.use('/api', rutasTelegram());
// Clima real de Alajuela para el fondo del escritorio
app.use('/api', rutasClima());
// Proyectos que aparecen solos desde GitHub (repos con portafolio.json)
app.use('/api', rutasProyectos());

// Serve static built files
const staticDir = path.join(__dirname, '..', 'dist');
// El CV se sirve desde la versión más reciente (la que Nelver subió por Telegram, si hay una).
app.get('/assets/pdfcv/NelverLopezCV.pdf', (req, res) => {
  res.set('cache-control', 'no-cache');
  res.sendFile(rutaPdf());
});
app.use(express.static(staticDir));

// healthcheck
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Fallback to index.html for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(staticDir, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  iniciarTelegram();
  precargarProyectos();
});
