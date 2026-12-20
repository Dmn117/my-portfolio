# AGENTS.md

Instrucciones para agentes de código (Codex, Claude Code y cualquier otro que lea `AGENTS.md`).
Este es el archivo canónico; `CLAUDE.md` lo importa.

## Qué es este proyecto

Portafolio personal de un desarrollador **backend**, de una sola página, en español. Parte de un boceto hecho en V0 (Vercel).
**Se conserva la esencia visual del boceto** (plataforma técnica oscura, un acento neón, tipografía Inter + mono y red de nodos; por decisión del autor el acento pasó del verde del boceto al rojo). Por indicación posterior del autor, los dinosaurios son modelos **3D wireframe articulados y huecos**, con aristas triangulares y vértices coherentes con la red. Se integran por sección y permiten configurar posición, pose, color y comportamiento.
**El contenido (textos, proyectos, tecnologías) es provisional y lo edita el autor**, por eso vive aislado en `src/content/`.

Antes de escribir UI, lee en este orden:
1. `docs/DESIGN.md` — sistema visual completo (color, tipografía, componentes, fondo, movimiento).
2. `docs/PAGE-STRUCTURE.md` — secciones, modelo de contenido y datos de ejemplo.
3. `docs/reference/*.jpg` — capturas del boceto. **Ante conflicto entre texto y captura, gana la captura.**
4. `design/tokens.css` — tokens listos para importar.
5. `docs/ROADMAP.md` — orden de trabajo y criterios de "terminado".

Para los dinosaurios prevalece la especificación 3D actual de `docs/DESIGN.md` §6.2; el SVG blueprint de las capturas es una referencia histórica sustituida por el autor.

## Stack objetivo

- **Next.js (App Router) + TypeScript estricto + Tailwind CSS v4** (V0 exporta este stack, así se puede reaprovechar su código).
- Fuentes con `next/font/google`: **Inter** → variable `--font-inter`; **JetBrains Mono** → variable `--font-mono-family`.
- Iconos: `lucide-react`. Animación: CSS primero; `framer-motion` solo si hace falta (aparición al scroll).
- Gestor de paquetes: **pnpm** (si el repo ya trae otro lockfile, usar ese).
- Sin librerías de partículas ni de UI pesadas. shadcn/ui es opcional y solo para primitivas accesibles; el look lo definen los tokens.
- 3D: **Three.js**, importado de forma diferida y renderizado en un worker compartido con `OffscreenCanvas` cuando se soporte. Modelos GLB locales con esqueleto y animaciones; registrar nuevos dinosaurios en `src/lib/dinosaurs/models.ts`.

## Estructura esperada

```
src/
  app/            layout.tsx, page.tsx, globals.css
  components/     SiteNav, Hero, SectionHeader, StackCard, ProjectCard,
                  QuoteBlock, TerminalBlock, LabCard, ContactSection, SiteFooter
  components/decor/  NetworkBackground, DinosaurScene
  content/        types.ts, site.ts   ← TODO el texto editable
  lib/            utils.ts (cn), accent.ts (mapas de clases por capa, especie y estado)
  lib/dinosaurs/  models.ts (registro), scene.ts (render, rig y poses)
public/models/    modelos GLB y procedencia/licencias
design/tokens.css
docs/
```

## Reglas no negociables

1. **Cero texto hardcodeado en componentes.** Todo sale de `src/content/site.ts`. Agregar un proyecto = agregar un objeto, sin tocar JSX.
2. **Usar tokens, no valores sueltos.** Colores vía utilidades (`bg-background`, `text-muted`, `border-border`, `text-accent`). Prohibido `#hex` inline en componentes. Las aristas y los vértices 3D leen los colores de los tokens CSS; sin rellenos sólidos ni iluminación de superficies, salvo las cuencas de los ojos, que se rellenan en el color de la especie por decisión del autor.
3. **Clases de Tailwind completas.** No construir nombres dinámicos (`` `text-${c}-400` ``); usar un `Record` en `lib/accent.ts`.
4. **Decoración sin capturar controles.** `NetworkBackground`: `aria-hidden`, `pointer-events-none`, `fixed`, detrás del contenido, con deriva visible y suave. `DinosaurScene`: `aria-hidden`, `pointer-events-none` (salvo los modelos del Museo, que se pueden girar arrastrando), integrado en secciones concretas con posición relativa/absoluta; sin cubrir texto ni enlaces. El T. rex del hero, el Velociraptor de Proyectos y el Apatosaurus de Filosofía recorren las zonas libres de su sección y esquivan los elementos marcados con `data-dinosaur-obstacle`; conservan su render compacto y giran en 3D al cambiar de dirección. El encuadre debe reservar espacio para todas las animaciones y giros, sin cortar cabeza ni cola. Puede observar movimientos del cursor mediante eventos pasivos: mirar, alertarse y realizar una acometida breve tras pasadas repetidas, con recuperación. En reposo mira alrededor, ruge visualmente y camina. Solo en `lg+`, con carga diferida y render pausado fuera de pantalla o con la pestaña oculta; pose estática con movimiento reducido.
5. **Accesibilidad:** HTML semántico (`header/nav/main/section/footer`, un solo `h1`), foco visible, contraste AA, y respetar `prefers-reduced-motion`.
6. **Rendimiento:** componentes de servidor por defecto; `"use client"` solo donde haga falta (canvas, observers). Sin imágenes pesadas; modelos GLB compactos, compartidos entre instancias, y recursos WebGL liberados al desmontar.
7. **Color en tres capas (decisión del autor, 2026-12-20; ver `docs/DESIGN.md` §2).** *Marca:* `--accent` es rojo y nunca cambia (logo, botones, enlaces, foco, selección). *Especie:* T. rex `--accent-red`, Velociraptor `--accent-indigo`, Apatosaurus `--accent-cyan`; cada sección con dinosaurio fija `--species` (`speciesScope` en `lib/accent.ts`) solo para su etiqueta, y el museo usa el color de cada ejemplar, también en su botón de descarga (única excepción interactiva a la marca). *Ambiente:* `ZoneFollower` escribe `--zone` según la posición de scroll, solo para la red del fondo; las secciones sin dinosaurio vuelven al rojo. Categorías y estados no tienen tono propio. Sin página muy colorida. El nav es el mapa de la landing y marca la sección activa solo en blanco.
8. No cambiar el diseño "porque queda mejor": si propones una variación, hazla aparte y dilo.

## Comandos

(Se completan al crear el proyecto con el roadmap; el estándar esperado es:)

```bash
pnpm install
pnpm dev          # desarrollo en http://localhost:3000
pnpm lint         # ESLint
pnpm test         # GLB, rig, aristas, vértices y comportamiento
pnpm typecheck    # tsc --noEmit
pnpm build        # build de producción
```

Antes de dar una tarea por terminada: `pnpm lint && pnpm typecheck && pnpm build` sin errores.

## Cómo verificar el diseño

- Compara tu resultado con la captura correspondiente en `docs/reference/` (1009×806 aprox.).
- Revisa a 375, 768, 1024 y 1440 px de ancho.
- Contenedor de referencia: `max-w-4xl px-6` centrado. Si algo no alinea con el borde derecho del nav, está mal.

## Estilo de código

- TypeScript estricto, sin `any`. Props tipadas con interfaces nombradas.
- Componentes pequeños y de una sola responsabilidad; nombres en inglés para código, textos de UI en español.
- Comentarios solo donde el *porqué* no sea obvio.
- Commits pequeños y en imperativo (`feat: add StackCard`, `fix: align nav with container`).

## Fuera de alcance (por ahora)

Modo claro, i18n, blog/CMS, backend, analítica, formulario de contacto. Si hace falta alguno, preguntar antes.

## Continuidad entre agentes

Lee `docs/HANDOFF.md` para el estado de la implementación elegida, las últimas correcciones, la validación y los pendientes. El apartado inicial de `docs/DESIGN.md` prevalece sobre las descripciones históricas de paginación, carrusel y pedestales. Desde el 2026-12-20 los proyectos, el Lab, el stack y el contacto son reales (datos del autor); el campo `isMock` se conserva por si se vuelve a necesitar un ejemplo. No se menciona Grupo Veloci ni sus proyectos.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
