# Portafolio backend

Portafolio personal en español con Next.js App Router, TypeScript estricto, Tailwind CSS v4 y dinosaurios 3D wireframe articulados. La dirección visual actual es **Ingeniería con carácter**: fondo técnico oscuro, rojo principal, lectura continua y museo interactivo.

Para continuar con otro agente, lee [docs/HANDOFF.md](docs/HANDOFF.md) junto con `AGENTS.md`. Incluye decisiones vigentes, validación, vista remota y pendientes reales.

## Desarrollo y vista por red

Requiere Node.js 20.9 o superior y pnpm 12.3.4.

```bash
pnpm install
pnpm dev
```

Inter y JetBrains Mono se sirven desde la aplicación mediante `next/font/google`; la primera compilación necesita acceso a Google Fonts. El build usa Webpack para ser compatible con el entorno de agentes.

Para servir el build en el puerto 3000 y permitir acceso desde otros dispositivos de la red:

```bash
pnpm build
pnpm start --hostname 0.0.0.0 --port 3000
```

Abre `http://localhost:3000` en este equipo o `http://<IP-del-equipo>:3000` desde la misma red. El comando no crea un túnel público de Internet.

## Verificación

```bash
pnpm lint && pnpm typecheck && pnpm build
pnpm test
```

Las pruebas del motor verifican los GLB reales, rigs, poses, deformación del wireframe, encuadres, zancadas, colisiones, selección de carriles y reacciones al cursor. Las capturas y comprobaciones de navegador de la dirección actual están en `docs/previews/ingenieria-con-caracter/`.

## Contenido editable

Todo el texto visible, metadata, etiquetas accesibles y configuración de dinosaurios vive en `src/content/site.ts`; los tipos están en `src/content/types.ts`.

**Los proyectos y herramientas actuales son mocks de presentación, no trabajos reales del autor.** Cada objeto tiene `isMock: true`: se muestra «Ejemplo» en lugar de atribuirle un estado de producción real. Al incorporar contenido real, actualiza ese objeto y cambia o elimina `isMock`. No se inventaron clientes, métricas ni resultados.

Los proyectos son desplegables nativos y funcionan sin JavaScript. `featured` abre un caso inicialmente; `headline` y `flow` permiten añadir un titular y un diagrama opcionales. Agregar o quitar proyectos, herramientas o grupos del stack no requiere modificar JSX.

Los contactos siguen con `href: null` hasta configurar URLs o `mailto:` reales. El componente muestra sus etiquetas y estado pendiente. Antes de publicar, configura `SITE_URL` para que Open Graph utilice el dominio definitivo.

## Dinosaurios y museo

- T. rex rojo en la presentación, Velociraptor azul junto al encabezado de Proyectos y Apatosaurus verde junto al de Enfoque. Los tres tienen espacio lateral para pasear sin invadir el texto.
- Recorridos horizontales con aceleración, giros 3D, bloqueo de pies, mirada, rugido visual y reacción a pasadas repetidas del cursor. La decoración evita los elementos con `data-dinosaur-obstacle` y permite pulsar los enlaces.
- Museo completo con tres modelos, fichas técnicas, procedencia y descarga de cada GLB. Cada modelo se gira por arrastre o con botones accesibles; el giro explícito funciona también con el movimiento automático pausado.
- Los modelos del museo tienen prioridad de espacio: escenario lateral de aproximadamente el 64 % del ancho en escritorio, cámara centrada y vistas estáticas con encuadre específico en móvil. Se conservan completos los giros y las animaciones.
- El acento sigue al dinosaurio visible más cercano, tanto en escenas 3D como en las vistas estáticas de móvil. La red de nodos permanece detrás del contenido.
- En el museo, cada ficha conserva el color de su especie y fija el acento global mientras ocupa el centro de la pantalla. El rojo del T. rex usa `--accent-red`, independiente del acento variable de página.
- Three.js se carga de forma diferida desde `lg`. Un worker y un contexto WebGL compartidos mantienen las escenas independientes. Se pausa fuera de pantalla y con pestaña oculta; se respeta `prefers-reduced-motion`.
- El botón de pausa del nav detiene red, recorridos y animaciones. La elección se conserva localmente cuando el almacenamiento está disponible.
- En móvil aparecen proyecciones SVG estáticas exportadas de los mismos GLB, sin descargar el motor ni los modelos 3D. El museo conserva todas sus fichas y descargas.

Los modelos y sus licencias están en [public/models/README.md](public/models/README.md). Son recursos CC0 de Quaternius; el motor no los presenta como modelado propio.

## Configurar una escena

`siteContent.decor.dinosaurs` y cada entrada de `siteContent.museum.exhibits` definen:

| Campo | Uso |
|---|---|
| `model`, `color` | Especie registrada y token rojo, azul, verde o naranja. |
| `pose`, `phase`, `animate` | Clip inicial, fase y reproducción automática. |
| `rotation`, `position`, `scale`, `joints` | Transformaciones y ajustes de articulaciones. Rotaciones en grados. |
| `behavior` | Intervalos, sensibilidad al cursor y recuperación. |
| `roaming` | Tamaño, tempo, padding y posición inicial preferida; la velocidad se deriva de la zancada. |
| `roaming.widthRatio`, `heightRatio` | Fracción máxima del escenario ocupada por el canvas. |
| `roaming.groundPreference` | Preferencia por el carril cercano al punto inicial. El hero la usa para situar al residente junto a la presentación. |
| `interactive` | Giro por arrastre y controles del museo. |

El registro de especies está en `src/lib/dinosaurs/models.ts`. Al cambiar modelos o colores, regenera las vistas estáticas:

```bash
pnpm generate:previews
```

El generador utiliza los GLB locales y los colores de `design/tokens.css`. Al añadir una especie, incorpora su GLB, licencia, rig y registro; amplía también la lista de exportación del generador.

La estructura y el historial de decisiones están en `docs/PAGE-STRUCTURE.md`, `docs/DESIGN.md` y `docs/ROADMAP.md`.
