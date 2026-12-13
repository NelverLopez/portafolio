import fs from 'fs';
import os from 'os';
import path from 'path';
import nodemailer from 'nodemailer';

// Datos compartidos y envío del CV por correo (lo usan Verik, el buzón y el bot de Telegram).

export const NOMBRE = 'Verik';
export const CORREO_NELVER = 'nelverlopez.e.e@gmail.com';
export const env = (k, d = '') => (process.env[k] || d).trim();
export const sitio = () => env('SITIO_URL', 'https://nelverlopez.com').replace(/\/$/, '');
export const urlPdf = () => `${sitio()}/assets/pdfcv/NelverLopezCV.pdf`;
// El CV que Nelver sube por Telegram reemplaza al del repositorio sin volver a desplegar.
export const rutaPdfSubido = path.join(os.tmpdir(), 'nelver-cv-actual.pdf');
const rutaPdfRepo = path.join(process.cwd(), 'dist', 'assets', 'pdfcv', 'NelverLopezCV.pdf');
export const rutaPdf = () => (fs.existsSync(rutaPdfSubido) ? rutaPdfSubido : rutaPdfRepo);

export async function enviarCorreo(destino, nombre) {
  const user = env('GMAIL_USER');
  const pass = env('GMAIL_APP_PASSWORD').replace(/\s/g, '');
  if (!user || !pass) throw new Error('El envío por correo todavía no está configurado.');
  const t = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
  const saludo = nombre ? `Hola, ${nombre}:` : 'Hola:';
  const texto = `${saludo}\n\nTe comparto el CV de Nelver López Granados, Ingeniero en Sistemas (automatización de procesos y agentes de IA). Va adjunto en PDF.\n\nPuedes ver sus proyectos funcionando en ${sitio()} o responder a este correo para hablar con él.\n\nSaludos,\n${NOMBRE}, asistente de Nelver\n\n—\nRecibiste este correo porque lo pediste en ${sitio()}.`;
  await t.sendMail({
    from: `"Nelver López" <${user}>`,
    to: destino,
    replyTo: CORREO_NELVER,
    subject: 'CV de Nelver López Granados',
    text: texto,
    attachments: [{ filename: 'CV-Nelver-Lopez.pdf', path: rutaPdf() }],
  });
}

