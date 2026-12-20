# Portafolio backend

Portafolio personal en español con Next.js (App Router), React, TypeScript estricto y Tailwind CSS v4.

## Desarrollo

Requiere Node.js 20.9 o superior y pnpm 12.3.4.

```bash
pnpm install
pnpm dev
```

Abre http://localhost:3000. Inter y JetBrains Mono se descargan durante la compilación mediante `next/font/google` y se sirven desde la aplicación; la primera compilación necesita acceso a Google Fonts.

## Verificación

```bash
pnpm lint && pnpm typecheck && pnpm build
pnpm test
pnpm start
```

`pnpm start` sirve el build de producción en http://localhost:3000.

El build usa Webpack, incluido en Next.js, porque el entorno de agentes restringe los puertos internos que Turbopack necesita para procesar PostCSS. El desarrollo conserva el compilador predeterminado de Next.js.

## Estructura

- `src/app/`: layout, página completa, estilos globales, icono e imagen Open Graph.
- `src/components/Container.tsx`: contenedor compartido `max-w-4xl px-6`.
- `src/components/skill-batch/`: chip existente adaptado a los tokens y a la fuente mono.
- `src/components/`: navegación, hero, stack, proyectos, filosofía, laboratorio y contacto.
- `src/components/decor/`: red de nodos móvil y dinosaurios 3D wireframe por sección.
- `src/content/site.ts`: todo el contenido editable, metadata, etiquetas accesibles y estados.
- `src/content/types.ts`: modelo completo y tipado del contenido.
- `src/lib/accent.ts`: clases completas de Tailwind para acentos y estados.
- `src/lib/dinosaurs/`: registro de especies, poses y articulaciones, carga GLB y render 3D con Three.js.
- `public/models/`: modelos GLB locales y sus licencias/procedencia.
- `src/lib/design-tokens.ts`: lectura de los mismos tokens para generar las imágenes sociales.
- `design/tokens.css`: fuente de verdad de los tokens visuales.
- `docs/`: diseño, referencias y roadmap.

## Contenido y salida

Los proyectos, grupos de stack y tarjetas de laboratorio se renderizan desde listas en `src/content/site.ts`. Añadir o quitar objetos no requiere modificar componentes. El contenido del boceto sigue siendo provisional; se conservaron el nombre y las tecnologías que ya tenía el autor.

Los enlaces de contacto tienen `href: null` y se muestran desactivados. Al asignar una URL real de GitHub, LinkedIn o `mailto:`, el componente genera el enlace accesible automáticamente.

Al elegir dominio y hosting, configura `SITE_URL` antes del build (ver `.env.example`) para que las URLs de Open Graph usen el dominio público. El valor de desarrollo es `http://localhost:3000`.

El contenido se renderiza en el servidor y permanece visible sin JavaScript. Los componentes de cliente gestionan la red, las escenas 3D y las apariciones al scroll. Respetan movimiento reducido y pausan las animaciones con la pestaña oculta. Los iconos de interfaz usan Lucide y los de GitHub y LinkedIn son SVG ligeros, ya que esta versión de Lucide no incluye marcas.

## Dinosaurios 3D

El T. rex es un modelo GLB real de Quaternius (CC0), con esqueleto de 29 articulaciones y seis animaciones. Tiene 1820 triángulos, pesa 327 KB y no necesita texturas. Se dibuja hueco, con aristas y vértices que se deforman con el esqueleto, coherentes con la red del fondo. La procedencia está en [public/models/README.md](public/models/README.md).

Se coloca una instancia verde en el hero y otra azul en contacto. Se configuran en `siteContent.decor.dinosaurs` de `src/content/site.ts`:

| Campo | Efecto |
|---|---|
| `model` | Especie registrada; inicialmente `trex`. |
| `pose` | `idle`, `attack`, `walk`, `run` o `jump`. |
| `rotation` | Giro `[x, y, z]` en grados. |
| `position` | Desplazamiento `[x, y, z]` dentro de la escena 3D. |
| `scale` | Escala respecto al tamaño base; `1` conserva el encuadre inicial. |
| `color` | `green`, `blue` u `orange`, derivados de los tokens CSS. |
| `phase` | Instante inicial del clip, como fracción de su duración. |
| `animate` | Reproducir el clip o mantener la pose estática. |
| `behavior` | Comportamientos autónomos y reacción al cursor; omitir para reproducir solo `pose`. |
| `roaming` | Recorridos por toda la sección; tamaño de referencia `width`/`height`, `speed` en px/s y `padding` en px. |
| `joints` | Giros adicionales en grados para cabeza, cuello, cola, caderas, brazos, muslos o rodillas. |

Por ejemplo, `joints: { head: [0, 0, -8] }` modifica la inclinación de la cabeza sobre la pose elegida. El componente `DinosaurScene` también admite `config` y `className` para situar una instancia en otra sección. Los anclajes de las dos instancias actuales están en `globals.css`; no hay controles de edición en la interfaz pública.

`behavior` configura `idleInterval` (segundos entre actividades), `walkSeconds` (duración de las caminatas), `agitationThreshold` (sensibilidad a las pasadas), `recoverySeconds` (pausa tras la acometida) y `cursorRadius` (radio de atención en píxeles). En reposo mira alrededor, ruge visualmente y camina. Observa el cursor cerca de la cabeza; moverlo repetidamente provoca alerta y una acometida, seguida de recuperación. Dejarlo quieto no provoca ataques. Los eventos son pasivos y los clics atraviesan la decoración. No se reproduce audio.

En el hero, `roaming` permite recorrer toda la sección por rutas que esquivan texto, chips y flecha. Esos elementos se marcan con `data-dinosaur-obstacle`; sus posiciones se vuelven a medir al cambiar el tamaño o cargar las fuentes. El tamaño del actor se adapta al espacio disponible y el desplazamiento usa Web Animations, sin un bucle adicional en el hilo de la interfaz. Se pausa con movimiento reducido, pestaña oculta o sección fuera de pantalla. El render sigue siendo compacto y el modelo gira en 3D para mirar hacia donde camina. Contacto conserva su escena local.

La cámara reserva espacio para los clips completos, los giros y los movimientos adicionales de cabeza y acometida. Así el hocico y la cola no se recortan al cambiar de pose.

Para añadir otra especie, coloca su GLB en `public/models/`, documenta su licencia, amplía el tipo `DinosaurModel` y registra sus clips y huesos en `src/lib/dinosaurs/models.ts`. Cada instancia mantiene su propio esqueleto y materiales; la descarga se comparte.

El motor y el GLB solo se cargan cerca de escenas visibles en escritorio (`lg+`). En móvil no se descargan. Cuando hay `OffscreenCanvas`, un único worker compartido renderiza todas las instancias para mantener libre el hilo de la interfaz; en navegadores sin esa API se usa el mismo motor en el hilo principal. La descarga del modelo se comparte en ambos casos.

Sin WebGL 2 se omite la decoración; con movimiento reducido se conserva una pose estática y se desactiva la reacción al cursor. Los recursos GPU se liberan al desmontar. `pnpm test` verifica el archivo, las poses, las articulaciones, la deformación de líneas y puntos, la estabilidad de los ajustes de huesos y las transiciones de comportamiento.

El estado de cada fase y la verificación están en [docs/ROADMAP.md](docs/ROADMAP.md).
