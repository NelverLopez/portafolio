# Cómo hacer que un proyecto aparezca solo en nelverlopez.com

1. Crea el repositorio **público** en la cuenta de GitHub **NelverLopez**.
2. Copia `portafolio.json` (de esta carpeta) a la **raíz** del repositorio, o a `proyectos/<nombre>/` si el repositorio reúne varios proyectos (como el de Portafolio), y llénalo.
3. Súbelo a la rama principal. En **máximo 30 minutos** aparece en la carpeta *Proyectos* del sitio, con su
   ficha, su presentación narrada por Verik y el botón «Ver en GitHub». Verik también lo conoce.

Para quitarlo del sitio, borra `portafolio.json`, archiva el repositorio o hazlo privado.

## Campos de `portafolio.json`

| Campo | Qué es | ¿Obligatorio? |
| --- | --- | --- |
| `nombre` | Nombre que se muestra | Sí |
| `tipo` | Categoría corta: «Desarrollo web», «Automatización», «Sistema interno»… | Sí |
| `problema` | Qué había que resolver | Recomendado |
| `solucion` | Qué se construyó (una oración; es lo que sale en la tarjeta) | Sí |
| `resultado` | Qué se logró | Recomendado |
| `tecnologias` | Lista de tecnologías | Recomendado |
| `cerrado` | `true` si es la versión de muestra de un proyecto privado (de una empresa) | No |
| `icono` | `web`, `ia`, `escritorio`, `movil`, `datos`, `servidor`, `inventario`, `tienda`, `reportes`, `documentos`, `herramienta`, `automatizacion`, `sistema`, `codigo` | No |
| `color` | Color del proyecto, en formato `#RRGGBB` | No |
| `orden` | Número para ordenar (menor sale primero) | No |
| `id` | Para enlazar el repo con un proyecto que ya está en el sitio: `diagnostico`, `verik`, `portafolio` o `inventario` | No |
| `diapositivas` | Diapositivas extra (hasta 10): `etiqueta`, `titulo`, `texto` y/o `puntos` (`titulo` y `texto`), y `narracion` opcional | No |

Si no pones diapositivas, la presentación se arma sola con el problema, la solución, el resultado y las tecnologías.

## Proyectos cerrados (de una empresa)

Nunca subas el código original ni datos reales. Haz una **versión de muestra**: quita nombres de la empresa,
contraseñas, cadenas de conexión y datos de clientes; usa datos ficticios. Pon `"cerrado": true`.
Para que el repo de muestra quede como el botón de GitHub de Diagnóstico PC o del inventario que ya están en el sitio,
pon `"id": "diagnostico"` o `"id": "inventario"`.
