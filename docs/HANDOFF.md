# Continuidad del portafolio — 2026-12-20

Lee primero `AGENTS.md` y el apartado inicial de `docs/DESIGN.md`. Este documento resume la implementación elegida y permite continuar con Claude Code u otro agente sin reconstruir la conversación.

## Decisiones vigentes del autor

- Dirección elegida: **Ingeniería con carácter**, la primera propuesta de `docs/review-2026-12-20/bocetos.html`. Profesional, cercana y con personalidad; conservar dinosaurios, animaciones, red e interactividad.
- Desde el 2026-12-20 el contenido es **real**:
  - Proyectos: Sepomex API (destacado), ftp2sftp y Agent Orchestrator.
  - Lab: `@manrp/http-problem`, `@manrp/deterministic-json` y Roomies.
  - Stack y contacto: GitHub, LinkedIn y correo.
  - Proyectos y Lab admiten `links` opcionales (repositorio, npm). Sepomex API y Agent Orchestrator no llevan enlace porque sus repositorios son privados.
  - No se menciona Grupo Veloci. El autor añadirá más proyectos.
  - Se edita en `src/content/site.ts`.
- Conservar los tres modelos GLB wireframe articulados: T. rex rojo, Velociraptor índigo y Apatosaurus cian. Se mantienen recorridos, giros, mirada, rugido visual, alerta, acometida y recuperación.
- Hero con T. rex a un costado. Velociraptor y Apatosaurus junto a los encabezados de Proyectos y Enfoque, con espacio propio para caminar; tarjetas y citas a ancho completo.
- Museo completo, modelos y fichas en lados alternos, sin pedestales ni títulos duplicados. Arrastre, giro por botones, restauración de vista, datos técnicos y descargas.
- Lectura continua con scroll nativo y proyectos desplegables HTML. Se retiraron `SegmentScroller` y `ProjectCarousel`; no restaurar la paginación histórica por accidente.

## Últimos cambios

1. Menú móvil y pausa global persistente. La red y los dinosaurios se pausan también con la pestaña oculta; se respeta movimiento reducido. El giro explícito del museo sigue funcionando al pausar.
2. Móvil usa SVG exportados de los GLB sin descargar Three.js ni modelos. Las vistas estáticas tienen `data-dinosaur-color`, de modo que también cuentan para el color de ambiente.
3. `ZoneFollower` ignora representaciones ocultas. Con la pausa, la red quieta se repinta cuando cambia `--zone`.
4. Las fichas usan colores propios de especie (`dinosaurAccentClasses`). Cada artículo del museo marca `data-zone` e incluye modelo y ficha completa.
5. Museo ampliado: escenarios de aproximadamente el 64 % del ancho disponible en escritorio, con proporción 3:2 y ficha más compacta. El orden de las columnas invierte también sus proporciones, para no reducir el Velociraptor al cambiar de lado. Cámara centrada, sin anclaje a un pedestal, y margen del 6 % sobre la envolvente completa de animaciones y giros.
6. Proyecciones `*-museum.svg` con encuadre específico para móvil. Solo el modelo se extiende 16 px a cada lado del contenedor; los textos mantienen su alineación. En 375 px, las tres siluetas medidas ocupan unos 343 px. Las imágenes generales de las otras secciones conservan su encuadre.
7. Lectura anatómica de los dinosaurios: dientes y garras en tono hueso, boca más viva, vientre atenuado y contorno reforzado (`wireframe.ts`, `parts` en `models.ts`, mismo criterio en `generate-dinosaur-previews.mjs`). Ver `docs/DESIGN.md` §6.2.
8. Color en tres capas y paleta óptima (rojo `#f87171`, índigo `#8f7df3`, cian `#13dcf6`): marca fija, especie por sección (`--species`) y ambiente ligado al scroll (`--zone`, `ZoneFollower`), que sustituye a `AccentFollower` y a su fundido temporal. Categorías y estados pasan a neutros. Detalle y mediciones en `docs/DESIGN.md` §2.
9. Stack pasa después de Enfoque y entra en el nav, que sigue el orden de la página. La sección activa del nav se marca solo en blanco, sin subrayado. El color de especie queda en el dinosaurio y la etiqueta de su sección; las secciones sin dinosaurio vuelven al rojo de ambiente.

## Archivos para orientarse

| Qué cambiar | Dónde |
|---|---|
| Contenido, mocks, etiquetas y configuración de escenas | `src/content/site.ts`, `src/content/types.ts` |
| Colores y fuentes | `design/tokens.css` |
| Maquetación y movimiento CSS | `src/app/globals.css` |
| Entradas laterales de Proyectos y Enfoque | `src/components/DinosaurSectionHeader.tsx` |
| Museo, fichas y controles | `MuseumSection.tsx`, `MuseumExhibit.tsx`, `MuseumViewer.tsx` |
| Capas de color y ambiente | `src/components/ZoneFollower.tsx`, `src/lib/accent.ts`, `design/tokens.css` |
| Pausa persistente | `src/components/MotionToggle.tsx`, `src/lib/motion.ts` |
| Registro de modelos y previews | `src/lib/dinosaurs/models.ts` |
| Cámara, poses y comportamiento | `src/lib/dinosaurs/scene.ts`, `framing.ts`, `behavior.ts` |
| Recorridos y colisiones | `src/lib/dinosaurs/roaming.ts`, `roaming-client.ts` |
| Exportar SVG desde los GLB | `scripts/generate-dinosaur-previews.mjs` |

Three.js sigue cargándose de forma diferida desde `lg`. Las instancias comparten worker, descargas y contexto WebGL, con alternativa de render en el hilo principal cuando no hay OffscreenCanvas. No se añadieron dependencias.

## Validación y evidencia

```bash
pnpm generate:previews
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Última ejecución: todos los comandos correctos; **51 pruebas aprobadas**. Las pruebas de cámara incluyen ahora giro completo, proporción 3:2 y el margen menor del museo, manteniendo todas las poses dentro del encuadre.

- Tamaño y siluetas: 375, 768, 1024 y 1440 px, sin desbordamientos ni errores de JavaScript. Giro por botones disponible con movimiento reducido. La medición de píxeles utiliza la alternativa del render en el hilo principal; las verificaciones de acento usan el worker normal.
- Acento del museo: 168 posiciones de scroll en ambos sentidos, a 375, 393, 768, 1024 y 1440 px, incluyendo pausa y movimiento reducido en 393 px. Las fichas mantienen sus colores incluso al forzar otro acento global.
- Móvil: cero solicitudes GLB en los perfiles comprobados. Las descargas del museo siguen disponibles a petición del visitante.
- Capturas y resultados: [índice de previews](previews/ingenieria-con-caracter/README.md), [tamaños](previews/ingenieria-con-caracter/museum-size-verification.json), [acentos](previews/ingenieria-con-caracter/museum-accent-verification.json).
- Axe y Lighthouse documentados en el índice corresponden a la base anterior a las últimas recolocaciones; no se presentan como nuevas mediciones. No se ha realizado una comprobación física en iPhone: el fallo comunicado con capturas se reprodujo y comprobó con Chromium.

Los scripts auxiliares de navegador de esta sesión están en `/tmp/portfolio-review-tools/`; son temporales. Las pruebas del repositorio se ejecutan con `pnpm test`; los resultados y capturas relevantes sí quedan versionados.

## Vista local y remota

La sesión de entrega sirve el build de producción en `0.0.0.0:3000`. El túnel público apunta a ese puerto:

[Abrir vista remota](https://landscapes-task-substantially-exchange.trycloudflare.com)

Es un túnel temporal: la URL y los procesos no persisten al reiniciar el equipo. No es un despliegue de producción. El servidor activo no refleja cambios de código hasta compilar y reiniciarlo.

```bash
ss -ltnp '( sport = :3000 )'
pnpm build
pnpm start --hostname 0.0.0.0 --port 3000
```

Antes de iniciar otro servidor en ese puerto, identifica el proceso existente. El log del servidor de esta sesión está en `/tmp/portfolio-preview-3000.log`. Cloudflared está en `/tmp/portfolio-tunnel/cloudflared`, con log en `/tmp/portfolio-tunnel/tunnel.log` y URL en `/tmp/portfolio-tunnel/url.txt`. Se inició con `tunnel --no-autoupdate --protocol http2 --url http://127.0.0.1:3000`.

## Pendientes reales

- Añadir los proyectos que el autor publique; confirmar el estado de Sepomex API (marcado `active`).
- Configurar enlaces reales de contacto; actualmente `href: null` evita inventar perfiles.
- Elegir hosting y dominio, definir `SITE_URL` antes de publicar y repetir las mediciones de rendimiento en ese destino.
- Conservar las pruebas de límites, siluetas y acento al modificar el museo. La cámara reserva espacio para ataques y giros, por lo que una pose frontal puede verse más estrecha que una de perfil.

No hay autorización para añadir blog/CMS, backend, analítica, formulario de contacto, modo claro o i18n. Los commits de esta entrega son locales; no se ha hecho push.

## Historial local de esta entrega

- `e61da25` — revisión de la implementación y propuestas visuales.
- `224b516` — dirección elegida, interactividad, correcciones del acento y museo ampliado.
- `d83271b` — capturas, video y resultados de verificación.
- El commit siguiente reúne la documentación final y esta nota de continuidad. Consulta `git log -4 --oneline` en la rama `feat/next-portfolio` para ver la serie completa.
