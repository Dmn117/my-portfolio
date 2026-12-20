---
description: Añade una sección nueva al portafolio respetando el sistema de diseño y separando el contenido
argument-hint: <nombre-de-la-sección>
---

Crea una sección nueva llamada **$ARGUMENTS** en el portafolio.

Pasos:
1. Lee `AGENTS.md`, `docs/DESIGN.md` y `docs/PAGE-STRUCTURE.md`. Mira en `docs/reference/` la sección más parecida y úsala como modelo.
2. Extiende el modelo en `src/content/types.ts` y agrega datos de ejemplo en `src/content/site.ts`. **Ningún texto va dentro del componente.**
3. Reutiliza `SectionHeader` (etiqueta mono + H2) y los componentes existentes antes de crear uno nuevo. Si creas uno, sigue las convenciones de `docs/DESIGN.md` §5.
4. Registra la sección en `src/app/page.tsx` con su ancla (`id`) y añade el link al nav desde `site.ts`.
5. Usa solo tokens (`bg-surface`, `text-muted`, `border-border`, `text-accent`…), `max-w-4xl px-6`, y espaciado vertical de sección `py-24`–`py-32`.
6. Verifica: `pnpm lint && pnpm typecheck && pnpm build`, y revisa a 375 y 1440 px.

Al terminar, resume en 3 líneas qué archivos tocaste.
