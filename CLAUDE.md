@AGENTS.md

## Notas específicas para Claude Code

- Las reglas del proyecto están en `AGENTS.md` (importado arriba). Léelo completo antes de actuar.
- Antes de construir un componente visual, **abre la captura de referencia** correspondiente de `docs/reference/` con la herramienta Read (puede ver imágenes) y compárala con tu resultado al final.
- Para trabajo nuevo usa los comandos del proyecto:
  - `/new-section <nombre>` — añade una sección completa siguiendo el sistema de diseño y el modelo de contenido.
  - `/design-check` — audita el código contra `docs/DESIGN.md` y reporta desviaciones.
- Para tareas de varios pasos, crea primero un plan corto y avanza según `docs/ROADMAP.md`, marcando lo completado.
- Si tienes acceso a un navegador (p. ej. Claude in Chrome o Playwright), levanta `pnpm dev` y verifica visualmente a 375 / 768 / 1024 / 1440 px.
- No edites `docs/reference/` ni `design/tokens.css` salvo que se te pida un cambio de diseño explícito.
