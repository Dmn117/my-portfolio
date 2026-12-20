# Ingeniería con carácter — versión implementada

Dirección elegida por el autor, conservando T. rex, Velociraptor y Apatosaurus articulados, la red de nodos, recorridos, mirada, rugido y reacciones. Velociraptor y Apatosaurus acompañan los encabezados de Proyectos y Enfoque en una composición lateral, con espacio para caminar. Las tarjetas mantienen su ancho completo. El museo conserva los tres modelos y sus fichas, giro por arrastre, controles de teclado y descargas. Se retiraron los pedestales por indicación del autor.

Los proyectos y herramientas continúan siendo **mocks**, identificados como ejemplos. No representan trabajos reales del autor. Todos sus datos y textos se editan en `src/content/site.ts`.

## Previews

- [Museo ampliado · T. rex · escritorio](museum-large-trex-1440.png)
- [Museo ampliado · Velociraptor · escritorio](museum-large-velociraptor-1440.png)
- [Museo ampliado · Apatosaurus · escritorio](museum-large-apatosaurus-1440.png)
- [Museo ampliado · T. rex · móvil](museum-large-trex-375.png)
- [Museo ampliado · Velociraptor · móvil](museum-large-velociraptor-375.png)
- [Museo ampliado · Apatosaurus · móvil](museum-large-apatosaurus-375.png)
- [Velociraptor junto a Proyectos · 1440 px](proyectos-aside-1440.png)
- [Apatosaurus junto a Enfoque · 1440 px](filosofia-aside-1440.png)

- [Escritorio · 1440 px](desktop-1440.png)
- [Escritorio · 1024 px](desktop-1024.png)
- [Tablet · 768 px](desktop-768.png)
- [Móvil · 375 px](desktop-375.png)
- [Móvil · acento azul junto al Velociraptor](mobile-accent-blue.png)
- [Móvil · acento verde junto al Apatosaurus](mobile-accent-green.png)
- [Proyectos y Velociraptor](projects-desktop.png)
- [Enfoque y Apatosaurus](approach-desktop.png)
- [Museo · T. rex](museum-desktop.png)
- [Museo · Velociraptor](museum-raptor.png)
- [Museo · Apatosaurus](museum-apatosaurus.png)
- [Museo en móvil · ficha del T. rex roja al acercarse al Velociraptor](museum-trex-accent-after.png)
- [Recorrido en video](recorrido.mp4)

Las imágenes se capturaron sobre el build de producción. Las capturas `museum-large-*` muestran el museo ampliado actual; las otras capturas del museo documentan estados anteriores. El video muestra la composición lateral y los recorridos junto a los encabezados, antes de ampliar el museo. La comprobación previa del museo registró alerta, acometida y recuperación durante el arrastre; se conservan sus modelos y controles. En móvil se muestran exportaciones estáticas de los GLB sin descargar Three.js.

## Verificación

- `pnpm lint`, `pnpm typecheck`, `pnpm build`: correctos.
- `pnpm test`: 51 pruebas aprobadas.
- Chromium a 375, 768, 1024 y 1440 px, con altura de 900 px: sin desbordamientos ni errores de JavaScript. Un solo H1 y anclas válidas.
- Axe WCAG A/AA, 2.1 AA y 2.2 AA: sin infracciones detectadas en esos anchos. La comprobación automática no sustituye una revisión de accesibilidad manual completa.
- Comprobados: menú móvil, despliegue de proyectos sin JavaScript, desplazamiento del T. rex, pausa global, persistencia de la pausa, movimiento reducido, arrastre del museo y giro explícito con animaciones pausadas.
- En 375 y 768 px no hubo solicitudes GLB en la carga auditada.

La colocación lateral se comprobó a 1024 y 1440 px, midiendo desplazamiento y ausencia de colisiones con los obstáculos del texto. Los resultados de navegador están en [verification.json](verification.json) y los estados observados en el video en [recording-checks.json](recording-checks.json).

El seguimiento del acento se comprobó también a través del túnel público: rojo, azul y verde coinciden en los tokens, la navegación y los píxeles de la red. Las vistas estáticas de móvil participan en el seguimiento; las alternativas ocultas del museo se ignoran. Pasaron las comprobaciones en móvil de 375 px con movimiento normal, pausado y reducido, tablet de 768 px y escritorio de 1440 px. Los perfiles móviles no descargaron GLB ni registraron errores de JavaScript. Resultados en [accent-verification.json](accent-verification.json).

La ficha del T. rex conserva ahora su rojo propio (`--accent-red`) aunque el acento global pase al azul o al verde. Nombre científico, dato curioso, bordes y descarga usan ese token fijo, igual que las fichas azul y verde. Cada ejemplar delimita además una zona de acento que incluye modelo y ficha completa. El [estado previo](museum-trex-accent-before.png) reproduce el cambio anticipado al azul; la [captura corregida](museum-trex-accent-after.png) conserva el rojo al aparecer el Velociraptor debajo.

La regresión del museo pasó en 168 posiciones de scroll (ida y vuelta), a 375, 393, 768, 1024 y 1440 px; el perfil de 393 px incluyó pausa y movimiento reducido. Se comprobaron el acento global de la ficha activa y los colores propios de las tres fichas, también forzando el acento global a azul y verde. Sin errores de JavaScript ni desbordamientos; cero GLB en móvil. Resultados en [museum-accent-verification.json](museum-accent-verification.json).

Tras ampliar el museo se comprobaron las siluetas y el giro explícito a 375, 768, 1024 y 1440 px. Los escenarios de escritorio miden aproximadamente 524×350 px y mantienen su anchura al alternar de lado. En móvil de 375 px, las siluetas ocupan unos 343 px sin desbordar la página. Para medir píxeles transparentes se utilizó la alternativa del render en el hilo principal; la regresión de acento conserva el worker normal. Datos en [museum-size-verification.json](museum-size-verification.json).

Medición base anterior a la recolocación lateral: Lighthouse 13.9.1 sobre el build local, una ejecución por perfil sin otras auditorías o grabación concurrentes:

| Perfil | Performance | Accessibility | LCP | TBT | CLS |
|---|---:|---:|---:|---:|---:|
| Escritorio | 100 | 100 | 0,3 s | 0 ms | 0 |
| Móvil | 98 | 100 | 2,0 s | 130 ms | 0 |

Son mediciones de laboratorio con Chromium headless y SwiftShader, no garantías de dispositivos o datos de campo. Valores y contexto en [lighthouse.json](lighthouse.json).

## Vista en red

La vista local se sirve con `pnpm start --hostname 0.0.0.0 --port 3000`. Durante la entrega se comprobó HTTP 200 tanto en localhost como en `http://192.168.1.35:3000`, la IP del equipo en la red local. La dirección depende de la red; este comando no crea un túnel público de Internet.
