---
description: Audita el código contra el sistema de diseño (docs/DESIGN.md) y reporta desviaciones
---

Audita `src/` contra `docs/DESIGN.md` y `AGENTS.md`. **No modifiques archivos**; solo reporta.

Revisa y lista, con `archivo:línea`:
1. Colores `#hex`/`rgb()` hardcodeados fuera de los tokens.
2. Texto de UI hardcodeado en componentes (debe estar en `src/content/`).
3. Clases de Tailwind construidas dinámicamente (`` `text-${x}` ``).
4. Contenedores que no usen `max-w-4xl px-6`, o secciones sin el espaciado `py-24`–`py-32`.
5. Decoración (`NetworkBackground`, `TRexBlueprint`) sin `aria-hidden`/`pointer-events-none`, o visible por debajo de `lg` (el dinosaurio).
6. Animaciones sin respeto a `prefers-reduced-motion`.
7. Más de un `h1`, falta de landmarks (`header`, `nav`, `main`, `footer`), enlaces/botones sin nombre accesible.
8. Uso de colores de acento fuera de su rol (azul/naranja solo semánticos).

Termina con una tabla: **Severidad (alta/media/baja) · Hallazgo · Archivo:línea · Arreglo sugerido**.
