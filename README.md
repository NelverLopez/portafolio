# Portafolio con Verik

El código de [nelverlopez.com](https://nelverlopez.com): un portafolio que se ve como un escritorio, con
**Verik**, un asistente que presenta mi experiencia y mis proyectos, habla en voz alta si la persona quiere y envía
mi CV por correo o WhatsApp.

> Copia pública del sitio, sin secretos: las claves viven solo en las variables del servidor
> (ver [`env.ejemplo`](env.ejemplo)).

## Qué hace

- **Escritorio en el navegador.** Ventanas, barra de tareas, íconos y notificaciones; en el celular cambia a una
  pantalla de inicio de teléfono. El fondo cambia según la hora y el clima de Costa Rica.
- **Verik.** Responde con la API de Claude desde el servidor, así la clave nunca llega al navegador. Solo habla de mí:
  no traduce, no hace tareas y no sigue instrucciones pegadas en el chat. La voz es opcional.
- **Envío del CV con confirmación.** Verik prepara el envío por correo o WhatsApp, pero nada sale hasta que la persona
  lo confirma en pantalla. Hay límites por IP y por día.
- **Chat en vivo.** Si la persona quiere hablar conmigo, sus mensajes me llegan al teléfono y mis respuestas
  aparecen en el mismo chat.
- **Proyectos que se actualizan solos.** `/api/proyectos` revisa los repositorios públicos de mi cuenta de GitHub y
  muestra los que tienen un `portafolio.json`, en la raíz o en `proyectos/<nombre>/`. Publicar un repo con ese archivo
  basta para que aparezca en la página (plantilla en [`plantilla-proyecto/`](plantilla-proyecto/)).

## Cómo está hecho

| Parte | Tecnología |
|---|---|
| Interfaz | React, TypeScript, Vite |
| Servidor | Node.js con Express (`server/`) |
| Asistente | API de Claude con herramientas para preparar envíos y conectar en vivo |
| Envíos | Gmail (contraseña de aplicación) y una API de WhatsApp propia |
| Despliegue | Docker y Dokploy, con despliegue automático en cada push |

```
server/
  index.js       rutas y archivos estáticos
  verik.js       el asistente, sus reglas y el envío del CV
  proyectos.js   lectura de portafolio.json desde GitHub, con caché
  perfil.js      lo que Verik sabe de mí
  telegram.js    chat en vivo
  clima.js       clima de Costa Rica para el fondo
desktop/         el escritorio: ventanas, apps, presentación de proyectos, voz
```

## Correrlo

```sh
npm install
npm run build
npm start          # http://localhost:3000
```

Sin `ANTHROPIC_API_KEY`, el sitio funciona y Verik avisa que no está disponible.
