# DESIGN.md — Sistema visual del portafolio

> **Dirección adoptada — Ingeniería con carácter (2026-12-20).** El autor eligió la primera propuesta de `docs/review-2026-12-20/`, conservando expresamente dinosaurios, animaciones, interactividad y museo completo. Este apartado prevalece sobre las descripciones históricas de paginación y carrusel que siguen.
>
> Se conserva la paleta, el contenedor `max-w-4xl px-6`, las fuentes, la red y los tres modelos GLB articulados. El hero presenta el nombre en dos líneas deliberadas, acciones a Proyectos/Contacto y el T. rex paseando por una zona libre junto al texto. Las secciones siguen lectura continua con scroll nativo; los proyectos pasan a desplegables HTML, con un caso inicialmente abierto y diagramas opcionales desde contenido. Los proyectos y herramientas actuales se identifican como ejemplos (`isMock`), sin atribuirlos a la experiencia real del autor. Por ajuste posterior del autor, Velociraptor y Apatosaurus también acompañan lateralmente los encabezados de Proyectos y Enfoque: comparten una entrada de dos columnas con espacio de recorrido propio, sin carril inferior ni estrechar las tarjetas o las citas.
>
> El museo sigue siendo una sección completa, con acceso desde el nav y el hero, tres escenarios alternos, fichas y descargas; por indicación posterior del autor se retiran los pedestales y el nombre queda solo en la ficha. El encabezado es compacto; las fichas crecen con su contenido en lugar de forzar una pantalla exacta. El giro por arrastre se complementa con botones de izquierda, derecha y restaurar vista. El nav incorpora pausa global persistente de red y dinosaurios. Movimiento reducido mantiene la pose estática, con giro explícito disponible en el museo. Bajo `lg`, se muestran exportaciones SVG de los GLB y se conservan las fichas, sin descargar Three.js ni los GLB. Las vistas estáticas comparten el indicador de color de la escena para que `ZoneFollower` siga al dinosaurio visible también en móvil; las representaciones ocultas no participan.
>
> **Ampliación del museo solicitada por el autor:** En escritorio, el escenario ocupa aproximadamente el 64 % del ancho disponible y la ficha el resto; la proporción se invierte junto con los lados para mantener iguales los tres escenarios. El visor usa proporción 3:2, centrado vertical del encuadre completo y margen de cámara del 6 %, conservando la envolvente de animaciones y giros. Las métricas de la ficha usan dos columnas en escritorio. En móvil, las proyecciones específicas `*-museum.svg` encuadran la silueta completa con menos espacio vacío; el modelo se extiende 16 px hacia cada margen del contenedor, conservando 8 px hasta el borde en 375 px. Las vistas de las otras secciones no cambian.

Extraído del boceto de V0 ("Backend portfolio"). **Este documento describe la esencia visual, no el contenido.**
Textos, proyectos, tecnologías y nombres del boceto son *placeholders editables*; el estilo es lo que debe respetarse.
Las capturas de referencia están en `docs/reference/` (se citan abajo). Ante cualquier duda, la captura manda.

---

## 1. Esencia

> **"Blueprint técnico de un ingeniero backend."**
> Terminal oscura + plano de ingeniería + red de nodos. Sobrio, preciso, con un único acento neón (rojo; el boceto usaba verde).

Palabras clave: *precisión, técnico, minimalista, oscuro, terminal, blueprint, arquitectura, calma*.

Principios:
1. **Oscuro y casi monocromo.** Negro puro-ish, texto gris claro, y un acento rojo. Todo lo demás es jerarquía por tamaño y opacidad.
2. **La tipografía hace el trabajo.** Un sans grande y apretado para títulos; un mono pequeño para metadatos, etiquetas y "voz de terminal".
3. **Metáforas de código en el copy de UI.** Las etiquetas de sección parecen paths, comandos o archivos: `~/portfolio`, `system.modules`, `case_studies`, `philosophy.md`, `connect()`, `$ echo $APPROACH`.
4. **Decoración que convive con el contenido.** Red de nodos móvil y dinosaurios 3D wireframe por sección: cuerpo completo hueco, aristas triangulares y vértices, `pointer-events: none` y encuadres que no tapen textos ni enlaces.
5. **Bordes finos, no sombras.** Profundidad con líneas de 1px y tintes de color al 5–10 %, no con drop-shadows.

---

## 2. Color

Fuente de verdad en código: `design/tokens.css`.

| Token | Valor | Uso |
|---|---|---|
| `--background` | `#0a0a0a` | Fondo de página (casi negro, no `#000`) |
| `--surface` | `#101010` | Tarjetas, bloques de arquitectura, terminal |
| `--surface-2` | `#161616` | Chips/tags, botones de icono |
| `--border` | `#222222` | Bordes por defecto (1px) |
| `--border-strong` | `#2e2e2e` | Borde de chips, hover |
| `--foreground` | `#ededed` | Títulos y texto principal |
| `--muted` | `#8a8a8a` | Párrafos, descripciones, links de nav |
| `--muted-2` | `#5c5c5c` | Metadatos mínimos, números de índice, anotaciones |
| `--accent` | `var(--accent-red)` | **Marca**: logo, botones, enlaces, foco y selección. Nunca cambia |
| `--accent-red` | `#f87171` · `oklch(0.71 0.166 22)` | T. rex y marca |
| `--accent-indigo` | `#8f7df3` · `oklch(0.66 0.17 288)` | Velociraptor |
| `--accent-cyan` | `#13dcf6` · `oklch(0.82 0.17 210)` | Apatosaurus |
| `--species` | `var(--accent-red)` | **Especie** de la sección; la redefine cada sección con dinosaurio |
| `--zone` | lo escribe `ZoneFollower` | **Ambiente**: red del fondo e indicador de sección del nav |
| Terminal dots | `#ef4444` `#eab308` `#22c55e` | Solo en el bloque de terminal |

Los valores neutros (`#0a0a0a`, `#101010`, etc.) son **estimados visualmente** de las capturas. La paleta de especies (2026-12-20) se eligió midiendo la distancia mínima en OKLab entre los tres colores con simulación de daltonismo (Machado 2009): 0,179 en el peor caso, frente a 0,079 de la anterior (rojo, azul, verde) y 0,025 de un esquema análogo. Mantiene el rojo y varía la luminosidad (índigo más oscuro, cian más claro). Los tres superan 6:1 de contraste sobre el fondo.

Reglas de uso (tres capas):
- **Marca (`--accent`, rojo fijo):** todo lo interactivo (botones, enlaces, borde hover de tarjetas), foco, selección, logo, punto del nombre, Contacto y las secciones sin dinosaurio. **Nunca** como fondo sólido grande.
- **Especie (`--species`, fijo por sección):** solo el dinosaurio y la etiqueta de su sección (`text-species`), y la ficha del museo de cada ejemplar, incluido su botón de descarga del `.glb`: es la única excepción interactiva a la marca, porque en la ficha todo es ya del color de la especie y un botón rojo añadiría un segundo color (el anillo de foco sigue siendo rojo). Proyectos usa índigo y Filosofía cian; sin dinosaurio, `--species` vale rojo. Viñetas, iconos de cita, prompt de terminal y nodos siguen en el rojo de la página: el autor no quiere una página muy colorida.
- **Ambiente (`--zone`, sigue al scroll):** solo la red de nodos del fondo. Ningún elemento que lea `--zone` lleva `transition` en ese color.
- **Nav:** es el mapa de la landing. La sección activa (`aria-current="location"`) se indica solo con texto `foreground`, sin subrayado ni color de especie; el anillo de foco de sus enlaces también es `foreground`.
- Categorías del stack y estados de proyectos y lab: sin tono propio (borde `border-strong`, texto y punto neutros). El texto del estado lleva el significado.
- Tintes de tarjeta de marca: `accent/5` de fondo + `accent/30` de borde.
---

## 3. Tipografía

| Rol | Familia | Notas |
|---|---|---|
| Sans (títulos + cuerpo) | **Inter** | Confirmado visualmente (la "t", "a" y "g" son Inter) |
| Mono (etiquetas, tags, nav-logo, terminal) | **JetBrains Mono** (alt. Geist Mono) | Estimado; se define con variable CSS `--font-mono` para cambiarla en un solo lugar |

Cargar con `next/font/google` (self-hosted, sin layout shift) y exponer como `--font-inter` y `--font-mono-family` (ver `design/tokens.css`, que las mapea a `font-sans` / `font-mono`).

Escala (valores aproximados medidos en el boceto, viewport ~1000 px de ancho):

| Elemento | Tamaño | Peso | Tracking | Color | Ref |
|---|---|---|---|---|---|
| H1 hero ("Juan Romero.") | `text-6xl → md:text-7xl` (~72px) | 700 | `tracking-tight` | foreground; el punto final es acento | `01-hero` |
| Subtítulo hero | `text-3xl` (~30–32px) | 500 | normal | muted; palabras clave en foreground | `01-hero` |
| H2 de sección | `text-4xl` (~40px) | 700 | `tracking-tight` | foreground | `02`, `03`, `07` |
| H3 de tarjeta de proyecto | `text-xl` (~20px) | 600 | normal | foreground | `04` |
| H3 de tarjeta Lab | `text-xl` | 600 | normal | foreground | `07` |
| Cita (filosofía) | `text-xl` (~20px) | 500 | normal | foreground | `06` |
| Párrafo / descripción | `text-base` – `text-lg` | 400 | normal | muted | todas |
| Etiqueta de sección (mono) | `text-sm` (~14px) | 400 | normal | accent | `02`, `03`, `06` |
| Tags / chips (mono) | `text-xs` (~12px) | 400 | normal | muted | `01`, `04` |

Truco del hero: en el subtítulo, solo 2 palabras clave van en `foreground` (`APIs`, `arquitecturas`) y el resto en `muted`. Se logra con `<span class="text-foreground">`.

---

## 4. Layout y espaciado

- Contenedor: **`max-w-4xl` (896px) centrado, `px-6`**. Nav, secciones y footer comparten el mismo ancho (los links de la derecha del nav alinean con el borde derecho del contenido).
- Una sola columna de lectura; grids solo de 3 columnas (`md:grid-cols-3`, `gap-5`/`gap-6`) para tarjetas de Stack y Lab. En móvil colapsan a 1 columna.
- Separación vertical entre secciones: generosa, **~`py-24` a `py-32`** (hay mucho aire negro entre secciones).
- Hero: ocupa ~100vh, contenido alineado a la izquierda, centrado verticalmente, con flecha ↓ animada abajo al centro.
- Bordes redondeados: tarjetas `rounded-lg` (8px); iconos y chips `rounded-md`; botones de contacto `rounded-lg`.
- Contacto y footer: centrados.

---

## 5. Componentes

Cada uno tiene captura de referencia. Nombres sugeridos para componentes en `src/components/`.

### 5.1 `SiteNav` — `01-hero`
- Sticky arriba, altura ~64px, fondo `background/80` + `backdrop-blur`, borde inferior `border`.
- Izquierda: logo mono en acento: `<JR />` (los `<`, `/>` en acento; letras en foreground-ish).
- Derecha: links `Skills · Proyectos · Filosofía · Lab · Contacto`, `text-sm`, muted → foreground en hover. Anclas `#skills`, `#proyectos`, `#filosofia`, `#lab`, `#contacto`.

### 5.2 `Hero` — `01-hero`
1. Prompt mono: `>_ ~/portfolio` (muted, con el glifo `>_` en acento).
2. H1 con punto final verde brillante (con un glow sutil `drop-shadow`).
3. Subtítulo grande con palabras clave resaltadas.
4. Fila de chips mono (`Node.js`, `TypeScript`, …): borde `border-strong`, fondo `surface-2`, `rounded-md`, `px-3 py-1.5`.
5. Estado: punto verde con pulso + "Disponible para proyectos" (muted, `text-sm`).
6. Flecha ↓ centrada al fondo, rebote lento.

### 5.3 `SectionHeader` — `02`, `03`, `06`, `07`, `08`
Reutilizable. Dos variantes de etiqueta:
- **Línea + mono:** `——— system.modules` (una línea horizontal de ~32px en acento/40 % seguida del texto mono en acento). Usada en Stack, Proyectos, Filosofía.
- **Icono + mono:** `⚗ R&D / Lab` (icono lucide `FlaskConical`) y `>_ connect()`.
Luego H2 y, opcional, párrafo muted `max-w-2xl`.

### 5.4 `StackCard` (×3 coloreadas) — `02`
- Tres tarjetas lado a lado: Core con tinte de marca (borde `accent/30`, fondo `accent/5`); Advanced e Infrastructure neutras (borde `border-strong`). `rounded-lg`, padding ~24px.
- Encabezado: icono en cuadrito `rounded-md bg-color/10` + título en **mono** semibold (`Core`, `Advanced`, `Infrastructure`).
- Lista con viñeta circular de color (6px) + texto muted `text-sm`/`base`.
- **Nodo conector:** punto de 8px del color de la tarjeta centrado sobre el borde inferior (`absolute -bottom-1`).
- Debajo del grid: fila decorativa de 3 iconos (`Database`, `Zap` en acento, `GitBranch`) unidos por líneas finas horizontales — simboliza el flujo entre capas.

### 5.5 `ProjectCard` — `04`, `05`
Ancho completo, apiladas con `gap-6`.
- Contenedor: borde `border`, fondo `surface`/transparente, `rounded-lg`, padding ~32px. Hover: borde `accent/40`.
- Fila superior: icono (`Server`) en cuadro `surface-2 rounded-lg` de 44px · **título** + **badge de estado** (neutro: borde `border-strong` y texto) · descripción muted debajo · **índice** `01/02/03` en mono muted-2, alineado arriba a la derecha.
- Bloque "Arquitectura": caja interna `surface` con borde, etiqueta mono muted con icono `Layers` y debajo el patrón en **semibold foreground**.
- Fila de tags tecnológicos (mismo chip del hero, `text-xs` mono).
- "Decisiones clave": etiqueta mono muted con icono `GitBranch` + lista con flecha en color de especie (`text-species`) y texto muted.

### 5.6 `QuoteBlock` — `06`
- Icono de comillas (`Quote`) en acento, y una **línea vertical fina** (`border-l`, muted-2/40) que cuelga debajo del icono.
- Cita: `text-xl font-medium` foreground, con comillas tipográficas incluidas en el texto.
- Subtexto: muted `text-sm`.
- Separación entre citas: ~32px.

### 5.7 `TerminalBlock` — `06`
- Caja `surface` con borde, `rounded-lg`, padding 20px.
- Tres puntos tipo macOS (rojo/amarillo/verde, 12px) arriba a la izquierda.
- Línea de comando: `$` en acento + `echo $APPROACH` muted, mono.
- Línea de salida en mono **semibold foreground**: `pragmatic && iterative && clean`.

### 5.8 `LabCard` — `07`
- Igual a StackCard pero **borde punteado** (`border-dashed`) en `accent/30`, fondo `accent/5`.
- **Etiqueta "LAB"** pequeña (mono, `text-[10px]`, uppercase, acento) pegada al borde superior-izquierdo, con fondo `background` para "cortar" el borde punteado.
- Icono en cuadrito, título 20px semibold, descripción muted.
- Estado: punto neutro + texto mono (`En desarrollo`, `Beta`, `Production`).
- Tags mono apilados verticalmente al final.

### 5.9 `ContactSection` + `SiteFooter` — `08`
- Etiqueta `>_ connect()`, H2 "¿Trabajamos juntos?", párrafo muted centrado `max-w-xl`.
- Tres botones de icono cuadrados 52px (`Github`, `Linkedin`, `Mail`): `surface-2`, borde, `rounded-lg`, hover → borde acento + icono acento.
- Footer: línea superior `border`, texto mono muted centrado `text-xs`: `> Built with precision • 2026` (el `>` en acento).

---

## 6. Fondo decorativo (la firma visual)

La red de nodos es una capa fija detrás del contenido (`position: fixed; inset: 0; pointer-events: none; z-index: 0`). Los dinosaurios son escenas 3D independientes integradas en las secciones elegidas, con fondo transparente y posiciones relativas/absolutas. El contenido mantiene su jerarquía y accesibilidad.

### 6.1 `NetworkBackground` — red de nodos (canvas)
- Decenas de **puntos diminutos del color de acento** (1.5–3px) dispersos por toda la ventana, con **líneas finas** que unen los vecinos cercanos formando constelaciones/grafo.
- Opacidad muy baja (puntos ~30–50 %, líneas ~10–15 %). Deriva suave pero visible, a 4–9 px/s; las conexiones cambian al acercarse o separarse los nodos.
- Implementación sugerida: `<canvas>` a pantalla completa, ~50–70 nodos (menos en móvil), unir pares a < ~150px, `requestAnimationFrame`, pausar si `document.hidden`, **respetar `prefers-reduced-motion`** (render estático).
- Nada de librerías pesadas (no tsparticles).

### 6.2 `DinosaurScene` — dinosaurios 3D wireframe

**Especificación actualizada por el autor (2026-12-19):** modelos tridimensionales de cuerpo completo con el estilo hueco de la red: aristas, vértices y polígonos sin relleno. Las referencias proporcionadas guían la silueta y la triangulación, sin incorporar las imágenes de stock. Permiten cambios de posición, orientación, escala, color y pose. Se empieza por T. rex y se prepara un registro para otras especies.

- **GLB real con esqueleto y animaciones**, servido desde `public/models/`; no se simula el volumen con un dibujo 2D.
- **Three.js directo**, sin bibliotecas de UI 3D adicionales, importado solo cuando la escena entra cerca del viewport en `lg+`.
- Render en un worker compartido con `OffscreenCanvas` para no bloquear el hilo de la interfaz; alternativa en el hilo principal cuando no se soporte esta API. El motor no depende del DOM y recibe tamaños, visibilidad y preferencias desde el componente.
- Aristas finas con antialiasing y puntos discretos en los vértices. Se conserva la triangulación del modelo para mantener el rig, los dientes y la silueta. Un pase de profundidad invisible oculta las aristas traseras, sin pintar las caras; el fondo de la página se ve a través del cuerpo. Sin superficie sólida, luces ni sombra de suelo.
- **Lectura anatómica (2026-12-20, a petición del autor):** cada zona del modelo tiene su propio tono derivado del color de la especie. Dientes y garras se dibujan en tono hueso (mezcla hacia `--foreground`), más opacos y con aristas más gruesas; la boca queda algo más viva y el vientre retrocede hacia `--background`. Las caras de perfil trazan el contorno con más intensidad que las vistas de frente, así se leen patas, cuello y cola. Al rugir o atacar se aviva sobre todo el cuerpo, y los dientes ya destacan. Las zonas se asignan por material del GLB en `parts` de `models.ts`; si un material mezcla piezas pequeñas sueltas (uñas del Apatosaurus) con una franja del cuerpo, se separan por islas de geometría. El Velociraptor tiene boca articulada (hueso `Jaw`), dientes pequeños y parejos, paladar y cuencas oculares rellenas sobre el modelo del pack (ver `public/models/README.md`): ruge con su propio clip y abre la boca al morder. **Cuencas encendidas (2026-12-20, a petición del autor):** no se dibujan ojos: la cuenca hueca que ya traen los modelos es la única zona con relleno sólido, en el tono de la especie llevado a saturación máxima, un neón intenso (HSL con saturación 1 y luminosidad 0,52, que sube a 0,62 con el dinosaurio alerta o atacando), como una mirada poseída. El borde de la cuenca usa el mismo neón. El resto del cuerpo sigue hueco. Las siluetas SVG de móvil usan los mismos tonos.
- El T. rex debe ser reconocible: cabeza grande, brazos cortos, patas traseras robustas y cola larga. El encuadre muestra el cuerpo completo.
- Las instancias se colocan por sección: T. rex rojo en el hero, Velociraptor índigo (sin plumas, al estilo del cine) en Proyectos, Apatosaurus cian en Filosofía y las tres especies en los pedestales del Museo. No se mantiene una figura fija durante todo el scroll.
- Hero, Proyectos y Filosofía usan recorrido libre. En `lg+`, Proyectos y Filosofía reservan un carril inferior (`.dinosaur-lane`) para que el actor camine sin tapar contenido; en pantallas anchas también usa los márgenes laterales. `data-dinosaur-obstacle="box"` bloquea la caja completa de una tarjeta; sin valor bloquea solo las líneas de texto.
- Colores: T. rex `--accent-red`, Velociraptor `--accent-indigo`, Apatosaurus `--accent-cyan`.
- El área de recorrido del hero ocupa toda la sección. Su actor recorre rutas por las zonas libres, esquivando textos, chips y flecha marcados con `data-dinosaur-obstacle`. Se desplaza mediante Web Animations y gira su modelo 3D al cambiar de dirección. Mantiene un canvas compacto para no renderizar WebGL a pantalla completa.
- Aparición y vuelta: cada dinosaurio de recorrido aparece en el centro horizontal de su sección, sobre la línea de suelo más baja. Su paseo es una vuelta completa: va a un borde elegido al azar (50/50), cruza hasta el borde opuesto y regresa al centro; en cada borde hace una pausa breve para dar la vuelta y, al cerrar la vuelta, mira alrededor y ruge antes de repetirla. Una alerta o una pausa (sección oculta) no recortan la vuelta: se retoma el tramo pendiente. Los modelos se materializan con un fundido y un leve escalado al estar listos. El hero reserva un carril bajo el texto, por encima de la flecha de explorar, para que el T. rex recorra todo el ancho.
- Movimiento natural del recorrido: los dinosaurios caminan solo en horizontal, sobre "líneas de suelo" libres, de perfil (80°). Arrancan acelerando, frenan al detenerse y, antes de cambiar de sentido, giran dando pasos. El giro es un muelle amortiguado con una capa de postura: la cabeza y el cuello se adelantan, el torso se inclina y la cola sigue con retraso. La velocidad en pantalla se deriva de la zancada del clip (`roaming.tempo` solo marca el ritmo), y un bloqueo de pies adelanta o retrasa el cuerpo dentro del lienzo para que la pata apoyada no patine. En los pedestales, "caminar" es pasear girando ±28° sobre sí mismo.
- Cámara ortográfica en todas las instancias (aprovecha el lienzo mejor que una perspectiva); en los pedestales el modelo se apoya en el borde inferior.
- El encuadre se calcula a partir de los clips completos muestreados a 60 Hz y todas las orientaciones posibles, con margen para mirada y acometida. La cámara permanece estable durante las animaciones: no se ajusta exclusivamente a la pose inicial ni sigue la cabeza con zooms.
- `src/content/site.ts` concentra `model`, `color`, `pose`, `position`, `rotation`, `scale`, `phase`, `animate`, `behavior`, `roaming` y offsets opcionales de articulaciones. Las rotaciones se expresan en grados. `roaming` define tamaño de referencia, velocidad y separación de los bordes; `behavior.walkSeconds` controla la duración de las caminatas de las instancias sin recorrido; las de recorrido caminan hasta llegar a cada punto de su vuelta.
- `src/lib/dinosaurs/models.ts` registra la URL, los clips y los nombres de las articulaciones de cada especie. Las instancias comparten la descarga y conservan esqueletos y materiales independientes.
- `aria-hidden`, `pointer-events-none`; no deben interferir con texto, anclas ni controles. Excepción: en el Museo (`interactive: true`) se puede arrastrar el modelo para girarlo, con inercia al soltar; girarlo mucho lo inquieta y puede acabar en acometida. En `lg+` cada ejemplar ocupa exactamente una pantalla bajo el nav (escenario a todo el ancho, pedestal y ficha debajo) y el scroll se ajusta a él (`scroll-snap-type: y proximity`), para que ninguna ficha quede cortada. El museo abre con un segmento de entrada (título) y cada ejemplar es un segmento más de la landing. La amenaza del Apatosaurus es el latigazo de cola, no un salto, que sería imposible para un saurópodo de ~20 t. No se añade un editor de poses a la interfaz pública.
- En reposo alterna exploración con la cabeza, rugido animado sin sonido y pasos cortos. Sigue el cursor cerca de la cabeza; solo las pasadas repetidas acumulan molestia. Después de la alerta hace una acometida corta, vuelve a su lugar y se recupera antes de reaccionar otra vez. La posición del cursor se observa mediante eventos pasivos limitados a 30 Hz, sin interceptar clics.
- En móvil no se descargan el modelo ni el motor 3D. El render se pausa fuera de pantalla y con la pestaña oculta. Con `prefers-reduced-motion`, se muestra una pose estática.
- Si no hay WebGL 2, la decoración se omite y el contenido sigue funcionando. Al desmontar, se liberan los recursos GPU.
- Procedencia y licencia documentadas en `public/models/README.md`. El T. rex inicial es de Quaternius (CC0), con rig y seis animaciones; las líneas y los puntos se adaptan a los tokens.

#### Museo

Sección `#museo` debajo de Contacto: una fila por especie que alterna lados en `lg+`. El modelo 3D interactivo (~58 % del ancho) descansa sobre un pedestal (tapa con línea del color del dinosaurio, cuerpo con el nombre científico y base); al lado va una ficha técnica con espécimen, nombre científico, datos paleontológicos, dato curioso, métricas del modelo (triángulos, huesos, animaciones y tamaño) y un enlace `download` al GLB con su licencia. Por debajo de `lg` se omite el modelo y queda la ficha. Los datos viven en `siteContent.museum`; un test comprueba que las métricas coinciden con los archivos reales.

Las capturas originales siguen guiando la interfaz, la tipografía y el espaciado. Su dinosaurio blueprint es una referencia histórica que esta indicación del autor sustituye.

---

## 7. Movimiento

Sutil y funcional. Nada llamativo.

| Efecto | Detalle |
|---|---|
| Aparición al scroll | fade + `translateY(12px → 0)`, 400–500ms, una vez (`IntersectionObserver` o `framer-motion` `whileInView`) |
| Punto "Disponible" | pulso (`animate-ping` en un halo detrás) |
| Flecha ↓ del hero | rebote lento (`animate-bounce` suavizado) |
| Hover en tarjetas | borde pasa a `accent/40`, transición 200ms |
| Red de nodos | deriva lenta continua |
| Dinosaurio | cabeza, rugido y pasos autónomos; alerta y acometida breve ante pasadas repetidas del cursor; pose estática con movimiento reducido |
| **Todo** | desactivar bajo `@media (prefers-reduced-motion: reduce)` |

---

## 8. Iconografía

- **lucide-react**, trazo 1.5–2px, tamaños 16/20/24.
- Iconos usados en el boceto: `Box`/`Cube` (Core), `Layers` (Advanced y "Arquitectura"), `Server` (Infrastructure y proyectos), `GitBranch` ("Decisiones clave"), `ArrowUpRight` (viñetas), `Quote`, `FlaskConical`, `Package`, `Wrench`, `Rocket`, `Database`, `Zap`, `Github`, `Linkedin`, `Mail`, `ArrowDown`.

---

## 9. Responsive

- Breakpoints Tailwind por defecto. Mobile-first.
- `< md`: grids a 1 columna, H1 `text-5xl`, nav compacta (links ocultos tras menú hamburguesa o scroll horizontal; el logo siempre visible).
- `< lg`: ocultar `DinosaurScene`. Mantener `NetworkBackground` con menos nodos.
- Probar a 375, 768, 1024, 1440.

---

## 10. Accesibilidad

- Contraste: `muted #8a8a8a` sobre `#0a0a0a` ≈ 5.7:1 (AA para texto normal). `muted-2` **no** para texto esencial (solo decoración/índices).
- Elementos decorativos (`NetworkBackground`, `DinosaurScene`) con `aria-hidden="true"`.
- `:focus-visible` con anillo de acento 2px offset 2px.
- Estados de color nunca solos: siempre acompañados de texto (`production`, `Beta`…).
- Navegación por teclado completa; `scroll-behavior: smooth` solo si no hay `prefers-reduced-motion`.

---

## 11. Qué NO hacer

- ❌ Gradientes llamativos, glassmorphism pesado, sombras grandes, neón saturado a pantalla completa.
- ❌ Más de un color para lo interactivo: botones, enlaces y foco son siempre del rojo de marca.
- ❌ Fondos blancos/claros (no hay modo claro en el boceto; si se agrega después será decisión explícita del autor).
- ❌ Fuentes decorativas. Solo sans + mono.
- ❌ Hacer que la decoración capture clics o tape texto.
- ❌ Mezclar el contenido del boceto con el diseño: los textos viven en `src/content/`.

## Landing por segmentos y color de ambiente

- Cada sección (`data-segment`) ocupa al menos una pantalla bajo el nav, con el contenido centrado (`.segment`). `SegmentScroller` convierte cada tick de rueda, `PageDown`/`PageUp` o espacio en un desplazamiento suave al segmento siguiente o anterior; una sección más alta que la pantalla se recorre antes por páginas (85 % de la vista), de modo que nada queda cortado. La inercia del touchpad se absorbe hasta `scrollend`. Con movimiento reducido el salto es instantáneo.
- Apariciones: los elementos `data-reveal` (incluidos los encabezados de sección) entran con fundido y desplazamiento de 20 px, escalonados entre hermanos; el contenido del hero entra al cargar.
- Ambiente: `ZoneFollower` calcula `--zone` a partir de la posición de scroll, sin temporizadores: si el visitante se detiene a mitad, el color se detiene; si vuelve, retrocede. Cada sección ocupa su tramo completo con el color de su dinosaurio visible (incluidas las siluetas móviles) o, sin dinosaurio, con el rojo por defecto; los elementos con `data-zone` desde `site.ts` (Contacto y cada ejemplar del museo) fijan el suyo. Tramos vecinos del mismo color se unen. Entre dos tramos, la mezcla ocupa una banda del 40 % de la altura de pantalla centrada en la frontera; fuera de ella el color es puro. Se mezcla en OKLCH (`color-mix`) por el camino corto de tono, que entre estas tres especies siempre pasa por magenta, violeta o azul (de cian a rojo: azul, violeta, magenta), nunca por el verde amarillento. `--zone` está registrado como `@property <color>` para que la red lea un color resuelto. Con movimiento reducido o pausa no hay mezcla: el color cambia en la frontera. El mismo cálculo marca con `aria-current="location"` el enlace del nav de la sección bajo el centro de la pantalla, que se ve en blanco.
- Secciones con dinosaurio (`.dinosaur-lane`): en `lg+` ocupan exactamente una pantalla; el contenido va arriba y el espacio sobrante (mínimo 14rem) es el carril del dinosaurio, que se reduce si el carril queda justo. Para que quepan, Proyectos es un carrusel (`ProjectCarousel`: un proyecto a la vista, flechas, puntos, contador, scroll-snap horizontal con gesto táctil; las diapositivas ocultas son `inert`) con tarjetas a dos columnas, y las citas de Filosofía van en tres columnas. Los encabezados de sección usan `mb-8` en `lg`.
- Render: todos los dinosaurios comparten un único contexto WebGL (`shared-renderer.ts`). Cada escena dibuja en una esquina del lienzo compartido y copia el resultado a su propio canvas 2D. Así no se supera el límite de contextos del navegador, que descartaba los más antiguos y dejaba a los primeros dinosaurios congelados mientras la página los seguía desplazando. Si el contexto se pierde y no se restaura en 1,5 s, se crea uno nuevo.

