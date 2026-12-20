# ROADMAP.md — Orden de trabajo

Marca `[x]` al completar. Cada fase termina con `pnpm lint && pnpm typecheck && pnpm build` en verde.

## Fase 0 — Andamiaje
- [x] Crear el proyecto en la raíz de este paquete: `pnpm create next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*"` (conservar `AGENTS.md`, `CLAUDE.md`, `docs/`, `design/`, `.claude/`).
- [x] Añadir `lucide-react` y, si se usa, `framer-motion`.
- [x] Scripts en `package.json`: `typecheck` (`tsc --noEmit`).
- [x] Verificar que sea Tailwind **v4** (`@import "tailwindcss";` en `globals.css`). Si no, migrar tokens a `tailwind.config`.

Se migró manualmente el proyecto Vite existente al andamiaje equivalente de `create-next-app` para conservar los archivos del autor. Se retiraron Storybook y sus dependencias; el componente de chips existente se adaptó a los tokens.

## Fase 1 — Fundaciones visuales
- [x] Importar `design/tokens.css` desde `globals.css`.
- [x] `layout.tsx`: cargar Inter (`--font-inter`) y JetBrains Mono (`--font-mono-family`) con `next/font`; `lang="es"`; metadata (título, descripción).
- [x] `lib/accent.ts`: mapas de clases para `green|blue|orange` y `Status`.
- [x] Contenedor compartido (`max-w-4xl px-6`).

**Hecho cuando:** una página de prueba muestra fondo `#0a0a0a`, texto Inter, un chip mono y un texto verde con los tokens correctos.

**Verificación de fases 0–1:** `pnpm lint && pnpm typecheck && pnpm build` sin errores. Página de prueba revisada en Chromium a 375, 768, 1024 y 1440 px: fuentes cargadas, tokens correctos, contenedor compartido y sin desbordamiento horizontal. También se verificaron metadata, idioma y movimiento reducido. El build utiliza Webpack por las restricciones de puertos internos de Turbopack en el entorno de agentes (ver `README.md`).

## Fase 2 — Contenido separado
- [x] `src/content/types.ts` y `src/content/site.ts` según `docs/PAGE-STRUCTURE.md` (con los datos de ejemplo).

El modelo incluye metadata, etiquetas accesibles y estados. Se conservaron el nombre y los chips existentes del autor; proyectos, filosofía y laboratorio usan los ejemplos del boceto. Las URLs de contacto admiten `null` hasta configurarlas.

## Fase 3 — Secciones (en este orden, comparando con la captura)
- [x] `SiteNav` + `Hero` (`01-hero.jpg`)
- [x] `SectionHeader` + `StackCard`×3 + conector de iconos (`02-stack-tecnico.jpg`)
- [x] `ProjectCard` (`03`, `04`, `05`)
- [x] `QuoteBlock` + `TerminalBlock` (`06-filosofia-terminal.jpg`)
- [x] `LabCard` con borde punteado y etiqueta "LAB" (`07-lab.jpg`)
- [x] `ContactSection` + `SiteFooter` (`08-contacto-footer.jpg`)

**Hecho cuando:** la página completa se parece a las capturas a 1024–1440 px y se ve bien en 375 px.

## Fase 4 — La firma visual
- [x] `NetworkBackground` (canvas, ver `DESIGN.md` §6.1).
- [x] `DinosaurScene`: modelos 3D wireframe con esqueleto, poses, transformaciones, colores y comportamiento configurables (`DESIGN.md` §6.2, indicación posterior del autor).
- [x] Red global fija en `layout.tsx`; dinosaurios integrados por sección, con `aria-hidden` y `pointer-events-none`.

El autor sustituyó el dinosaurio SVG del boceto por modelos 3D reales. La base usa un T. rex GLB de Quaternius (CC0) en hero y contacto, con instancias independientes. Se conservan los datos del rig y las animaciones para cambios de pose; las configuraciones viven en `src/content/site.ts` y el registro de especies en `src/lib/dinosaurs/models.ts`.

## Fase 5 — Pulido
- [x] Aparición al scroll, pulso del estado "Disponible", flecha del hero.
- [x] `prefers-reduced-motion` respetado en todo.
- [x] Navegación por teclado, foco visible, un solo `h1`, contraste AA.
- [x] Lighthouse ≥ 95 en Performance y Accessibility.
- [x] Open Graph / favicon (`<JR />`).

**Verificación inicial de fases 2–5 (2026-12-19, anterior al cambio a 3D):**

- `pnpm lint && pnpm typecheck && pnpm build` sin errores; página, icono e imagen Open Graph prerenderizados.
- Chromium a 375, 768, 1024 y 1440 px: anclas válidas, contenedores alineados, sin desbordamiento horizontal y dinosaurio visible solo en `lg+`.
- Axe WCAG A/AA y 2.1 AA sin infracciones en móvil y escritorio. Se verificaron teclado, enlace para saltar al contenido, contenido sin JavaScript y cambio de movimiento reducido durante la sesión.
- Canvas animado con movimiento normal y estático con movimiento reducido; apariciones al scroll verificadas.
- Lighthouse móvil sobre el build local: **Performance 100 / Accessibility 100**, LCP 1.1 s, TBT 60 ms y CLS 0. Los resultados dependen del entorno de medición.
- Los índices de proyecto usan `text-muted` para satisfacer contraste AA. El contenido de las tarjetas y los textos accesibles siguen centralizados en `src/content/site.ts`.

**Revalidación inicial del cambio a 3D (2026-12-19, anterior al wireframe):**

- `pnpm test`: 5 pruebas sobre el GLB real, las poses disponibles, los huesos, la deformación de la malla y la estabilidad de los ajustes de articulaciones durante 180 frames de animación.
- `pnpm lint && pnpm typecheck && pnpm build` sin errores.
- Chromium a 375, 768, 1024 y 1440 px: sin desbordamientos; render WebGL 2 real desde `lg+`, una descarga compartida para las dos instancias y ninguna descarga del motor/modelo en móvil.
- Render en un worker compartido con `OffscreenCanvas`, con alternativa en el hilo principal cuando esa API no está disponible. Se verificaron la pausa por movimiento reducido/visibilidad, el cambio de tamaño y la omisión de la decoración sin WebGL o sin JavaScript.
- Axe A/AA y 2.1 AA sin infracciones en móvil y escritorio.
- Lighthouse local con render por software: **Performance 100 / Accessibility 100** en escritorio y móvil. Escritorio: LCP 0.3 s, TBT 0 ms, CLS 0. Móvil: LCP 1.1 s, TBT 60 ms, CLS 0. Son mediciones del entorno de prueba, no garantías para todos los dispositivos.
- T. rex low-poly completo, materiales facetados, iluminación y sombra de contacto; poses, transformaciones y colores independientes en hero y contacto. Procedencia y licencia del modelo documentadas en `public/models/README.md`.

**Revalidación inicial del wireframe y los comportamientos (2026-12-19, anterior a los recorridos libres):**

- T. rex hueco con aristas triangulares y vértices deformados por el rig; sin relleno visible, luces ni sombra de suelo. Se conserva el GLB original de 327 KB para mantener la silueta y las articulaciones.
- Red con deriva visible de 4–9 px/s. En reposo el dinosaurio explora con la cabeza, ruge visualmente y da pasos cortos. Las pasadas repetidas frente a la cabeza provocan alerta, acometida y recuperación; un cursor quieto no provoca ataques. Todo se configura por instancia en `src/content/site.ts`.
- `pnpm test`: 11 pruebas del GLB, rig, poses independientes, estabilidad de articulaciones, coordenadas de aristas, deformación de vértices y transiciones de comportamiento. `pnpm lint && pnpm typecheck && pnpm build` sin errores.
- Chromium a 375, 768, 1024 y 1440 px sin desbordamientos; Axe A/AA y 2.1 AA sin infracciones. Verificados movimiento normal/reducido, pausa con pestaña oculta, mirada sin ataque ante cursor quieto, alerta/acometida/recuperación, ciclo autónomo y navegación por enlaces. También carga diferida, una descarga compartida, cambio de tamaño durante la carga y alternativas sin OffscreenCanvas, WebGL o JavaScript.
- Lighthouse local con render por software: **Performance 100 / Accessibility 100** en escritorio y móvil. Escritorio: LCP 0.3 s, TBT 0 ms, CLS 0. Móvil: LCP 1.1 s, TBT 70 ms, CLS 0. La medición se realizó sin otros procesos de prueba o codificación de vídeo en paralelo; los resultados dependen del entorno.

**Recorridos libres y corrección del encuadre (2026-12-20):**

- El área de recorrido del T. rex verde abarca todo el hero. Camina por rutas que evitan textos, chips y flecha; gira en 3D al cambiar de dirección. El render se mantiene compacto y el desplazamiento usa Web Animations, con pausa al ocultar la pestaña, salir de pantalla o activar movimiento reducido. Contacto conserva su escena independiente.
- Se corrige el hocico recortado: el encuadre considera los clips completos, los giros y el margen de la mirada y la acometida, en lugar de medir solo la pose inicial. La cámara permanece estable durante las animaciones.
- `pnpm test`: 17 pruebas, incluidas rutas por todo el espacio libre, colisiones con obstáculos estrechos, espacios ocupados, duración de caminatas, envolvente de los clips y encuadre de cámaras perspectiva/ortográfica en distintos formatos. `pnpm lint && pnpm typecheck && pnpm build` sin errores.
- Chromium a 375, 768, 1024 y 1440 px sin desbordamientos; también revisión visual a 1920 y 2560 px. Axe A/AA y 2.1 AA sin infracciones. Se mantienen carga diferida, una descarga compartida y alternativas sin OffscreenCanvas, WebGL o JavaScript.
- Prueba real de recorrido: 461 px de desplazamiento sin invadir los rectángulos del contenido ni salir del hero. Ataque al cursor con toda la silueta dentro del canvas; pausa del desplazamiento y del rig con pestaña oculta o movimiento reducido, reanudación y navegación verificadas.
- Lighthouse local: escritorio **Performance 100 / Accessibility 100** (LCP 0.3 s, TBT 0 ms, CLS 0); móvil **Performance 98 / Accessibility 100** (LCP 1.1 s, TBT 160 ms, CLS 0). Ambas mediciones cumplen el objetivo ≥ 95; dependen del entorno de prueba.

**Nuevas especies y museo (2026-12-20):**

- Velociraptor rojo (token `--dinosaur-red`) en Proyectos y Apatosaurus azul en Filosofía, con el mismo recorrido libre, mirada, alerta, acometida y recuperación que el T. rex del hero. Modelos CC0 de Quaternius con el mismo rig; procedencia en `public/models/README.md`.
- Sección Museo bajo Contacto: tres pedestales con modelo interactivo, ficha técnica y descarga del GLB.
- Corrección del encuadre: la envolvente se muestreaba a 30 Hz y perdía picos de clips rápidos (salto del raptor, latigazo del saurópodo); ahora a 60 Hz.
- `pnpm test`: 37 pruebas (las de GLB, rig, aristas y encuadre se ejecutan por especie, más la coherencia de las fichas del museo y los tokens de color). `pnpm lint && pnpm typecheck && pnpm build` sin errores.
- Chromium a 375, 1024, 1440 y 2560 px: sin desbordamiento horizontal, ningún modelo descargado en móvil, actores visibles y sin solapar obstáculos; alerta → acometida → recuperación verificada en el Velociraptor y el Apatosaurus.

**Ajustes de tamaño y movimiento (2026-12-20):**

- Se retira el T. rex de Contacto a petición del autor; el museo queda justo después.
- Modelos más grandes: actores de recorrido mayores (hero 640×300, raptor 560×290, Apatosaurus 760×330), menos margen de encuadre, cámara ortográfica también en los pedestales con el modelo apoyado en la base, y museo en filas alternas con el modelo a ~58 % del ancho.
- Movimiento más natural (sustituido después por rutas horizontales de perfil): orientación según la dirección, aceleración y frenado, giro en el sitio antes de cambiar de rumbo, caminata sincronizada con el desplazamiento y paseo sobre el pedestal en lugar de avanzar y retroceder. Los ataques se reproducen cerca de su tempo original.
- `pnpm test`: 43 pruebas (nuevas: velocidad de la marcha por especie, orientación por dirección, giros por el camino corto y encuadre apoyado en el pedestal). Verificado en Chromium a 375, 1024 y 1440 px: sin desbordamientos ni solapes, sin descargas 3D en móvil y aceleración/frenado continuos (sin saltos de posición).

## Fase 6 — Contenido real y salida
- [ ] Reemplazar el contenido de ejemplo por el real (solo `src/content/site.ts`).
- [ ] Enlaces reales de GitHub / LinkedIn / email.
- [ ] Decidir hosting y dominio (no incluido en este paquete).

Pendiente de los datos definitivos del autor. Los botones de contacto permanecen desactivados cuando `href` es `null`; no se asignaron perfiles ni emails de ejemplo. Al elegir dominio, configurar `SITE_URL` antes del build para las URLs sociales.

## Ideas del autor para después
- [x] Un solo contexto WebGL compartido para todos los dinosaurios: se acabó la congelación al volver a secciones anteriores (2026-12-20).
- [x] Menos scroll: secciones con dinosaurio de una pantalla con carril flexible, carrusel de proyectos y citas en tres columnas (2026-12-20).
- [x] Nueva paleta: rojo como acento principal y color del T. rex, azul para el Velociraptor, verde (`--accent-green`) para el Apatosaurus (2026-12-20).
- [x] Vuelta completa de los dinosaurios (borde al azar → borde opuesto → centro), landing por segmentos con desplazamiento suave por tick, apariciones escalonadas y acento de página según el dinosaurio en pantalla (2026-12-20).
- [x] T. rex del hero con carril a todo el ancho; aparición centrada con primer sentido aleatorio; museo paginado por tick de rueda y fundido de carga de los modelos (2026-12-20).
- [x] Rendimiento: `DinosaurScene` es un shell que renderiza su caja en el servidor; el runtime (`DinosaurSceneRuntime`) solo se descarga e hidrata en `lg+`, a menos de una pantalla y en un momento ocioso, precargando su GLB. La red de nodos arranca con `requestIdleCallback` y los `.glb` llevan `Cache-Control` (1 día + `stale-while-revalidate`) (2026-12-20).
- [x] Caminata horizontal de perfil, giros con postura (cabeza, torso, cola), bloqueo de pies contra la caminata lunar, Apatosaurus con su nombre real y museo arrastrable a ancho completo (2026-12-20).
- [x] Más especies 3D wireframe en otras secciones (Velociraptor y Apatosaurus, 2026-12-20).
- Plesiosaurio para Docker u otras especies, registradas con sus propios rigs, poses y colores.

## Dirección adoptada — Ingeniería con carácter (2026-12-20)

El autor eligió la primera propuesta de la revisión y pidió conservar todos los dinosaurios, animaciones, museo e interactividad. Indicó además que los proyectos y herramientas siguen siendo mocks, y retiró los pedestales del museo para evitar repetir su título.

- [x] Hero con nombre en dos líneas, acceso a Proyectos/Contacto y T. rex junto a la presentación. Un carril preferido configurable le permite caminar y girar sin cruzar los obstáculos.
- [x] Scroll nativo y proyectos desplegables HTML, con un caso destacado y diagrama opcional desde datos. Funcionan sin JavaScript. Los mocks se identifican como ejemplos.
- [x] Se conservan Velociraptor y Apatosaurus con recorridos, mirada, alerta, acometida y recuperación, red móvil y acento según la especie cercana.
- [x] Museo completo, tres escenarios alternos sin pedestales, fichas técnicas y descargas. Giro por arrastre y botones de giro/restauración accesibles; el giro explícito sigue disponible al pausar el movimiento.
- [x] Pausa global de red y dinosaurios, persistencia local y respeto de movimiento reducido. Vistas SVG exportadas de los mismos GLB en móvil, sin descargar modelos ni Three.js.
- [x] `pnpm lint && pnpm typecheck && pnpm build` correctos. `pnpm test`: 50 pruebas aprobadas.
- [x] Chromium a 375, 768, 1024 y 1440 px: sin desbordamientos ni errores de JavaScript; Axe A/AA, 2.1 AA y 2.2 AA sin infracciones detectadas. Comprobados menú móvil, proyectos sin JS, pausa y persistencia, movimiento reducido, recorrido del hero y giro/arrastre del museo. El T. rex recorrió 140 px durante la muestra de comprobación; en la grabación se observaron alerta → acometida → recuperación.
- [x] Lighthouse local: Performance **100 escritorio / 98 móvil**, Accessibility **100 en ambos**. Escritorio: LCP 0,3 s, TBT 0 ms, CLS 0. Móvil: LCP 2,0 s, TBT 130 ms, CLS 0. Una ejecución por perfil con Chromium headless y SwiftShader, sin otra auditoría o grabación concurrente; no son métricas de campo.
- [x] Capturas, video y resultados en `docs/previews/ingenieria-con-caracter/`. Vista por red local en el puerto 3000 (`0.0.0.0`).

La fase de contenido real y dominio continúa pendiente: no se inventaron proyectos, herramientas, perfiles de contacto ni resultados del autor.

**Reubicación lateral solicitada por el autor:** Velociraptor y Apatosaurus acompañan los encabezados de sus secciones, con entradas de dos columnas y sin carril inferior. Las tarjetas y citas conservan su ancho. La selección de tamaño exige al menos 48 px de recorrido libre, para no aceptar una pose que cabe pero no puede caminar; nueva prueba de ese caso, 51 pruebas del motor aprobadas. Se mantienen los modelos 3D, reacciones, pausa y museo sin pedestales.

**Corrección del acento en móvil:** Las vistas SVG comparten el marcador de color con las escenas 3D, de modo que el acento sigue a la representación visible también por debajo de `lg`. Se excluyen las alternativas del museo ocultas tras cargar el modelo. La pausa desactiva la transición de color del `body` para que la red quieta adopte el nuevo acento. Verificados tokens, navegación y píxeles de la red mediante el túnel público: móvil de 375 px con movimiento normal, pausado y reducido, tablet de 768 px y escritorio de 1440 px. Sin descargas GLB ni errores de JavaScript en los perfiles móviles. `pnpm lint && pnpm typecheck && pnpm build` correctos; 51 pruebas aprobadas. Capturas y resultados en `docs/previews/ingenieria-con-caracter/`.

**Acento propio de las fichas del museo:** Se reproduce y corrige el cambio al azul de los detalles del T. rex al acercarse al Velociraptor. El token fijo `--accent-red` se usa en la ficha, el render 3D y las imágenes generadas; `--accent` conserva su función de acento variable de página. Cada artículo fija además su color mientras ocupa el centro de la vista. Verificadas 168 posiciones de scroll en ambos sentidos, a 375, 393, 768, 1024 y 1440 px, con pausa y movimiento reducido en 393 px; también la independencia de las fichas al forzar el acento global. Sin errores de JavaScript ni desbordamientos, sin GLB en móvil. Regeneración de previews, lint, tipos, 51 pruebas y build correctos. Evidencia en `docs/previews/ingenieria-con-caracter/museum-accent-verification.json`.

**Ampliación del museo:** Escenarios laterales de aproximadamente el 64 % del espacio disponible en escritorio, invirtiendo también las proporciones al alternar de lado. Cámara centrada sin anclaje inferior, proporción 3:2 y margen del 6 % sobre la envolvente completa. Fichas más compactas y SVG `*-museum.svg` ajustados a la silueta, con extensión visual hacia los márgenes en móvil. Medidos escenarios de unos 524×350 px en escritorio y siluetas de unos 343 px de ancho en móvil de 375 px; sin desbordamientos ni errores de JavaScript en 375, 768, 1024 y 1440 px, giro explícito disponible con movimiento reducido. Pruebas de encuadre ampliadas a 360°, proporción 3:2 y margen del museo: 51 pruebas aprobadas; regeneración de SVG, lint, tipos y build correctos. Las capturas actuales usan el prefijo `museum-large-`.

**Continuidad:** Estado actual, decisiones del autor, límites de la validación, vista remota y pendientes reunidos en `docs/HANDOFF.md`, enlazado desde `AGENTS.md` y `README.md`. Revisión, implementación y evidencia registradas en commits locales; no se publica ni se hace push.
