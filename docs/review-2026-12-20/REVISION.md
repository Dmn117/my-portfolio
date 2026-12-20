# Revisión del portafolio y propuestas visuales

20 de diciembre de 2026. Revisión del código y del build de producción, comparados con `docs/DESIGN.md`, `docs/PAGE-STRUCTURE.md`, las ocho capturas originales y los tokens actuales. No se modificó la aplicación: las propuestas viven en esta carpeta.

La recomendación es conservar los dinosaurios y hacer más directo el recorrido profesional: quién eres, qué problema sabes resolver, qué has construido y cómo contactar contigo. El rigor ya se percibe en el lenguaje visual; la cercanía puede aparecer en la voz, en las decisiones que explicas y en los dinosaurios como pequeños habitantes de la página.

## Lo que ya funciona

- El fondo oscuro, Inter + JetBrains Mono, las líneas finas y el rojo forman una identidad consistente. El contenedor de 896 px alinea navegación y contenido.
- Los dinosaurios sí son una firma propia. Los GLB articulados, el wireframe hueco y las reacciones discretas encajan con la red de nodos. No recomiendo sustituirlos por mascotas genéricas ni llenar cada sección de efectos.
- La arquitectura separa contenido, componentes y motor 3D. La página se prerenderiza y la mayor parte de la interfaz permanece en componentes de servidor.
- El motor tiene decisiones de rendimiento sensatas: carga diferida, worker compartido, un contexto WebGL, GLB sin texturas, resolución limitada y pausa según visibilidad y movimiento reducido. Las descargas de modelos se comparten entre instancias.
- Hay pruebas útiles del rig, encuadre, aristas, vértices, marcha, colisiones y comportamiento. No son solamente comprobaciones del marcado.

## Hallazgos confirmados y prioridad

Las prioridades distinguen problemas observados de cambios de dirección visual. Los textos y enlaces provisionales ya están documentados como pendientes del autor.

| Prioridad | Hallazgo | Evidencia y efecto | Recomendación |
|---|---|---|---|
| Alta | Los indicadores del carrusel tienen un área de clic insuficiente. | [ProjectCarousel.tsx](../../src/components/ProjectCarousel.tsx#L81): los inactivos miden 6 × 6 px y el activo 24 × 6 px. Axe marca `target-size` en los cuatro anchos; Lighthouse resta accesibilidad. | Conservar el punto pequeño dentro de un botón con área efectiva de 44 × 44 px. WCAG 2.2 AA exige 24 × 24 px o una excepción de separación; 44 px es la propuesta de comodidad táctil. |
| Alta | El contenedor del carrusel no recibe foco. | [ProjectCarousel.tsx](../../src/components/ProjectCarousel.tsx#L47): `onKeyDown` está en un `div` sin `tabIndex` y sus tarjetas no contienen enlaces ni controles enfocables. Axe detecta `scrollable-region-focusable`. Las flechas exteriores sí permiten cambiar de proyecto, pero el manejador de flechas del track queda fuera del recorrido de Tab actual. | Hacer accesible el track, darle nombre e instrucciones, o mover el manejo de flechas a controles enfocables. Si se conserva el carrusel, probar Tab, flechas, lector y gesto táctil. |
| Media | La alternativa sin JavaScript deja los proyectos secundarios fuera del árbol accesible. | [ProjectCarousel.tsx](../../src/components/ProjectCarousel.tsx#L61): el HTML inicial marca las diapositivas 2 y 3 con `aria-hidden` e `inert`; sin hidratación los botones no actualizan ese estado. Confirmado con JavaScript desactivado. Las tarjetas siguen en el HTML, pero eso no equivale a que todo el contenido sea accesible. | Renderizar una lista legible de base y activar el comportamiento de carrusel tras hidratar, o usar un proyecto destacado y dos entradas visibles con expansión nativa. |
| Media · UX | El scroll impone un recorrido muy marcado. | [SegmentScroller.tsx](../../src/components/SegmentScroller.tsx#L75) cancela eventos de rueda y absorbe su cola. Una rueda de 50 unidades llevó de `scrollY=1` a `840` en la prueba de escritorio. La página mide 8 637 px a 1440 × 900 y 9 427 px a 375 × 900. | Probar scroll nativo en el recorrido principal y reservar, si se desea, segmentos para el museo. Es una variación explícita de la especificación vigente, que pide este comportamiento; no un incumplimiento de la implementación. |
| Media · diseño | El hero tiene jerarquía, pero poca dirección hacia tu trabajo. | [Hero.tsx](../../src/components/Hero.tsx#L22): a 1440 px el apellido `Proa.` queda aislado en una segunda línea. La única acción explícita del hero es una flecha a Skills; no hay un CTA visible a proyectos/contacto. Nueve chips compiten con el mensaje. | Introducir saltos de nombre deliberados, un rol claro y dos acciones: «Ver proyectos» y «Conversemos». Elegir tres capacidades de backend para la entrada y dejar el resto del stack más abajo. |
| Media · diseño | En móvil desaparece la firma de los dinosaurios. | [dinosaur-scene-shared.ts](../../src/components/decor/dinosaur-scene-shared.ts#L12): las escenas se ocultan bajo `lg`. Confirmado a 375 y 768 px, con cero solicitudes GLB. Es correcto según la especificación actual y bueno para el peso. | Proponer una imagen estática ligera exportada del GLB para móvil, sin descargar Three.js. Es una ampliación de diseño pendiente de adoptar, no un cambio al motor de escritorio. |
| Media · diseño | El museo añade mucho recorrido y una pantalla exclusiva para su encabezado. | [MuseumSection.tsx](../../src/components/MuseumSection.tsx#L12): título en un segmento completo, seguido de tres ejemplares en segmentos separados. En móvil las fichas permanecen aunque no haya modelo visible. | Mantenerlo como exploración opcional: entrada compacta y fichas expandibles, o sección a la que se entra deliberadamente tras el contacto. No hace falta eliminarlo. |
| Pendiente de salida | Hoy no hay una vía de contacto funcional. | [site.ts](../../src/content/site.ts): GitHub, LinkedIn y correo tienen `href: null`. Los tres botones de [ContactSection.tsx](../../src/components/ContactSection.tsx#L37) se muestran desactivados. Es un estado previsto del proyecto. | Configurar al menos una vía real antes de publicar y mostrar una etiqueta de texto. La versión final debe permitir iniciar una conversación desde el hero y desde el cierre. |

El alcance de WCAG 2.2 sobre tamaño/separación puede consultarse en [W3C: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum). Los resultados completos están en [browser-audit.json](browser-audit.json).

## Profesional, atractivo y cercano

El contenido actual describe tecnologías y patrones, pero aún no permite evaluar tu experiencia real: los proyectos son ejemplos declarados. La siguiente mejora de credibilidad consiste en contar dos o tres casos propios con contexto, responsabilidad, decisión, contrapartida y evidencia. Un resultado cualitativo comprobable también sirve; no hace falta inventar porcentajes, clientes, tráfico ni años de experiencia.

Para cada caso, el modelo de contenido podría incorporar `problem`, `role`, `constraints`, `decision`, `tradeoff`, `outcome` y `links` opcionales. Todo seguiría viviendo en `src/content/`; los componentes solo representarían los datos. Si un proyecto tiene confidencialidad, puede mostrarse un diagrama anonimizado y explicar tu aportación sin revelar información ajena.

La secuencia propuesta es: presentación breve → proyectos → capacidades → cómo trabajas → laboratorio → contacto → museo opcional. Mover los proyectos antes del stack, compactar secciones y simplificar el menú son variaciones de la estructura vigente, presentadas aquí para comparar. La idea es que alguien pueda entender tu valor sin explorar cada pantalla.

Las frases actuales sobre arquitectura comunican criterio, aunque podrían pertenecer a muchos portafolios. Una voz propia puede mostrarlo en acciones: «Me gusta entender el problema antes de abstraerlo» o «Explico qué ganamos y qué cuesta cada decisión». El matiz humano debe sonar a ti; los textos de los bocetos son propuestas editables.

Los dinosaurios pueden tener una presencia más próxima al contenido y un pequeño pie de figura. No necesitan representar artificialmente una competencia —por ejemplo, asignar “escalabilidad” a una especie— para justificar que te gustan. Mantendría los tres colores y el acento que sigue a la especie; los colores de estado deberían mantener un significado estable, independientemente de ese acento decorativo.

Un caso especialmente propio es el motor del portafolio: worker, rig, rutas, encuadre y rendimiento. Puede entrar al laboratorio con un diagrama y código verificable. Hay que acreditar los modelos de Quaternius como recursos CC0 y distinguir ese recurso del trabajo de integración que sí hiciste.

## Rendimiento medido

Build de producción servido localmente, Chromium headless con SwiftShader, Lighthouse 13.9.1. Una ejecución por perfil con la configuración predeterminada de móvil y el preset de escritorio; sin otra auditoría de navegador concurrente. Los resultados son de laboratorio local, no una garantía del hosting ni datos de usuarios reales.

| Métrica | Escritorio | Móvil |
|---|---:|---:|
| Performance | 100 | 98 |
| Accessibility | 96 | 96 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| LCP | 0,3 s | 1,1 s |
| Total Blocking Time | 0 ms | 150 ms |
| CLS | 0 | 0 |
| Transferencia de la carga auditada | 645 KiB | 258 KiB |

Fuente reproducible de la medición: [lighthouse-summary.json](lighthouse-summary.json). La transferencia corresponde al recorrido de carga medido; no es el peso de todos los recursos de toda la página. Un buen resultado de SEO automatizado tampoco confirma que el dominio, las URLs sociales o el contenido final estén listos para producción.

No hay evidencia para justificar una reescritura del motor. Tampoco se necesita una librería de partículas, un framework 3D de UI ni una nueva biblioteca de animación. La búsqueda por pares de 60 nodos está acotada; su complejidad teórica por sí sola no demuestra un problema práctico.

Sí merece una mejora focalizada la inicialización 3D: [scene.ts](../../src/lib/dinosaurs/scene.ts#L63) vuelve a medir la envolvente de animaciones y la zancada por instancia, aunque reutiliza el GLB descargado. [framing.ts](../../src/lib/dinosaurs/framing.ts#L14) recorre clips a 60 Hz y calcula límites precisos de la malla deformada. Antes de cambiarlo, mediría el tiempo hasta el primer frame y los mensajes del worker al entrar al museo. Si tiene coste apreciable, precalcular esos datos por especie y clips, con una clave que considere los ajustes de articulaciones; las transformaciones de instancia pueden aplicarse después. No se debe reducir arbitrariamente el muestreo y reintroducir el recorte de hocico o cola.

La precarga del GLB del raptor ya aparece en la carga inicial de escritorio, aunque Proyectos todavía no sea visible. Es coherente con `rootMargin: "100% 0px"` y prioridad baja. Se puede ajustar en función de datos de red y primer frame; no conviene desactivar una precarga útil solo para mejorar un contador.

La medición actual no incluye un INP de campo, consumo de batería, GPU física de gama baja ni una sesión prolongada. LCP/TBT de carga no miden por sí solos la suavidad de caminar, girar o arrastrar en el museo. Los umbrales de referencia actuales son LCP ≤ 2,5 s, INP ≤ 200 ms y CLS ≤ 0,1 al percentil 75, separados por móvil/escritorio: [Google: Web Vitals](https://web.dev/articles/vitals). No se propone añadir analítica, que está fuera del alcance acordado.

## Robustez y mantenimiento

Estas observaciones salen del código; no se provocaron fallos de red ni del worker durante la medición normal:

- **Carga del runtime sin captura de rechazo.** En [DinosaurScene.tsx](../../src/components/decor/DinosaurScene.tsx#L58), el `import().then(...)` carece de `catch`. Un fallo al descargar ese chunk puede dejar el shell sin estado final y una promesa rechazada. Conviene mostrar una alternativa estática u omitir la escena limpiamente, con reintento acotado.
- **Recuperación de un worker ya activo.** [worker-client.ts](../../src/lib/dinosaurs/worker-client.ts#L42) rechaza inicializaciones pendientes y termina el worker tras un error, pero los controladores ya creados conservan una referencia al worker anterior. Sus escenas no reciben una señal para reinicializarse. Añadir notificación de error, timeout de inicio y recreación con un canvas nuevo haría completa la recuperación. La recuperación del contexto WebGL sí está contemplada por separado.
- **Control del movimiento.** Hay buen soporte de `prefers-reduced-motion`, pero no un control visible para pausar el movimiento continuo. Añadir «Pausar animaciones» permitiría detener red, recorridos y pulso sin cambiar la configuración del sistema. Revisar el alcance con [W3C: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html); la preferencia del sistema no sustituye automáticamente una revisión de este criterio.
- **Museo interactivo oculto a tecnologías de asistencia.** [MuseumExhibit.tsx](../../src/components/MuseumExhibit.tsx#L26) y el runtime marcan la escena `aria-hidden`, mientras permiten arrastrarla con puntero. Si se ofrece girar como función pública, añadir controles de giro etiquetados y acceso por teclado/sin arrastre. Las fichas técnicas ya contienen la información textual, por lo que el modelo no debe convertirse en un requisito para leerlas.
- **Documentación desfasada.** `README.md` aún describe dos T. rex, colores y posiciones antiguos y una propiedad `roaming.speed`; el código actual usa tres especies y `tempo`. El roadmap conserva mediciones históricas que identifican su contexto: hay que añadir las actuales, sin confundir esos resultados anteriores con una certificación vigente.
- **Cobertura de navegación.** Las 49 pruebas pasan y están concentradas en dinosaurios. Añadir unas pocas pruebas de navegador para carrusel por teclado, contenido sin JS, móvil sin recursos 3D, movimiento reducido y contacto configurado tendría más valor que duplicar tests de estilos.

## Bocetos entregados

| Boceto | Qué permite evaluar | Relación con el diseño vigente |
|---|---|---|
| **Ingeniería con carácter** — recomendado | Nombre con corte deliberado, T. rex junto a la presentación, CTA a proyectos, un caso visible con diagrama y un cierre cercano. | Conserva paleta, fuentes, contenedor y wireframe. Propone cambiar distribución del hero, orden, longitud de secciones y presentación de proyectos. |
| **Cuaderno de campo** | Una entrada más editorial, notas al margen, casos que explican decisiones y un laboratorio con ingeniería propia. | Variación más marcada: cambia la jerarquía del H1 y reemplaza la secuencia de pantallas por lectura continua. |
| **Móvil con identidad** | Entrada compacta, navegación con contacto visible, proyectos expandibles y un dinosaurio estático sin coste WebGL. | Extiende la identidad a móvil mediante una exportación del GLB; no pretende descargar el motor 3D en móvil. |

Los tres son bocetos de jerarquía, composición y tono. Las figuras son proyecciones estáticas de los GLB reales de este repositorio, no un reemplazo del motor articulado. El pequeño movimiento del boceto solo ilustra presencia y pausa; no representa la locomoción final. Las descripciones de proyectos se identifican como ejemplos y los botones de contacto siguen pendientes de datos reales. No se inventaron resultados profesionales.

- Fuente de los bocetos para la vista interactiva: `bocetos.html`.
- Capturas completas: [Ingeniería con carácter](captures/proposal-character.png), [Cuaderno de campo](captures/proposal-field.png), [Móvil con identidad](captures/proposal-mobile-375.png).
- Capturas actuales: [1440 px](captures/current-1440.png), [1024 px](captures/current-1024.png), [768 px](captures/current-768.png), [375 px](captures/current-375.png), [Proyectos](captures/current-proyectos-1440.png), [Filosofía](captures/current-filosofia-1440.png), [Entrada del museo](captures/current-museo-1440.png).

## Orden sugerido para una implementación posterior

1. Corregir foco, áreas táctiles y alternativa sin JS del carrusel. Mantener todavía la dirección visual para que esos arreglos sean pequeños y comprobables.
2. Elegir una composición del hero y la estructura de lectura. Mi recomendación es **Ingeniería con carácter**, incorporando el tono del Cuaderno de campo.
3. Incorporar dos casos reales y una vía de contacto. El autor aporta los datos; la UI debe admitir contenido incompleto sin inventarlo.
4. Añadir pausa global y alternativa estática móvil; compactar la entrada al museo y dar acceso equivalente al giro.
5. Medir inicialización/animación 3D en un equipo con GPU física y aplicar optimizaciones solo donde la medición señale coste. Actualizar documentación y repetir la auditoría sobre la versión que finalmente se publique.

La comprobación de esta revisión incluyó `pnpm lint`, `pnpm typecheck`, `pnpm build` y `pnpm test`: todos correctos, con 49 pruebas aprobadas. El primer build falló dentro del sandbox al leer la salida de TypeScript; el mismo comando terminó correctamente fuera del sandbox, sin cambios de código. Las capturas y Axe se ejecutaron a 375, 768, 1024 y 1440 px, con altura de 900 px. No hubo desbordamiento horizontal ni errores JavaScript en esa carga normal. La verificación de los bocetos y sus controles está en [mockup-checks.json](mockup-checks.json).
