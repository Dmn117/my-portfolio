# PAGE-STRUCTURE.md — Estructura de la página y modelo de contenido

Una sola página (`/`) con scroll y anclas. Idioma de la UI: **español**.

> ⚠️ **Todo el texto de este archivo viene del boceto y es contenido de ejemplo.**
> El autor lo va a editar. Por eso el contenido se separa del diseño: vive en `src/content/*.ts` y los componentes solo lo renderizan.
> No hardcodear textos dentro de los componentes.

## Orden de secciones

| # | Ancla | Etiqueta mono | Título | Componentes | Captura |
|---|---|---|---|---|---|
| — | — | `<JR />` | (nav) | `SiteNav` | `01-hero` |
| 1 | `#inicio` | `>_ ~/portfolio` | Nombre + subtítulo | `Hero` | `01-hero` |
| 2 | `#proyectos` | `case_studies` | El trabajo, por dentro. | `ProjectsSection`, `ProjectCard`×N (desplegables) | `03`, `04`, `05`; dirección adoptada |
| 3 | `#filosofia` | `philosophy.md` | Rigor para construir. Curiosidad para seguir. | `SectionHeader`, `QuoteBlock`×N, `TerminalBlock` | `06-filosofia-terminal` |
| 4 | `#skills` | `system.modules` | Las piezas del sistema. | `SectionHeader`, `StackCard`×3, conector | `02-stack-tecnico` |
| 5 | `#lab` | `R&D / Lab` | Desde el laboratorio. | `SectionHeader`, `LabCard`×N | `07-lab` |
| 6 | `#contacto` | `>_ connect()` | ¿Qué estás construyendo? | `ContactSection` | `08-contacto-footer` |
| 7 | `#museo` | `exhibits/` | Los otros habitantes. | `MuseumSection`, `MuseumExhibit`, `MuseumViewer`, `SiteFooter` | — (añadido por el autor) |

Stack va después de Filosofía (decisión del autor, 2026-12-20) para que, tras las dos secciones con dinosaurio, la página vuelva al rojo por defecto. El nav es el mapa de la landing en ese mismo orden: Proyectos, Enfoque, Stack, Lab, Museo y, al final, Hablemos.

Decoración global en `layout.tsx`: `NetworkBackground`. Los dinosaurios 3D (`DinosaurScene`) se integran por sección: T. rex rojo en Hero, Velociraptor índigo en Proyectos, Apatosaurus cian en Filosofía (los tres con recorrido libre) y los tres en pedestales del Museo; sus poses, colores y transformaciones se configuran en `siteContent.decor.dinosaurs` (ver `DESIGN.md` §6.2).

## Modelo de contenido (TypeScript)

El tipo de implementación actual en `src/content/types.ts` amplía el ejemplo de abajo: `hero.nameLines`, descripción, acciones y residente; proyectos con `isMock`, `featured`, `headline`, `flow` y `links` opcionales; herramientas con `isMock` y `links`; etiquetas para pausa y giro del museo. Los mocks se muestran como ejemplos y el contenido real se incorpora objeto por objeto. El museo conserva interactividad, fichas, métricas y descargas. La dirección adoptada usa scroll nativo y vistas estáticas exportadas de los GLB en móvil; ver el apartado inicial de `DESIGN.md`.

Crear en `src/content/types.ts` y poblar con los datos de ejemplo en `src/content/site.ts`.

```ts
export type Accent = "primary" | "neutral"; // primary = marca (rojo)
export type Status = "production" | "active" | "beta" | "development";

export interface SiteContent {
  brand: { logo: string };                 // "JR"
  nav: { label: string; href: string }[];
  hero: {
    prompt: string;                        // "~/portfolio"
    name: string;                          // "Juan Romero"
    tagline: { text: string; highlight?: boolean }[]; // partes del subtítulo; highlight=true → foreground
    chips: string[];
    availability: string;                  // "Disponible para proyectos"
  };
  stack: {
    label: string; title: string;
    groups: { title: string; icon: string; accent: Accent; items: string[] }[];
  };
  projects: {
    label: string; title: string; intro: string;
    items: {
      title: string; status: Status; description: string;
      architecture: string; tech: string[]; decisions: string[];
    }[];
  };
  philosophy: {
    label: string; title: string;
    quotes: { text: string; note: string }[];
    terminal: { command: string; output: string };
  };
  lab: {
    label: string; title: string; intro: string;
    items: { title: string; icon: string; description: string; status: Status; tags: string[] }[];
  };
  contact: {
    label: string; title: string; text: string;
    links: { kind: "github" | "linkedin" | "mail"; href: string; label: string }[];
  };
  footer: { text: string };
}
```

## Contenido de ejemplo del boceto (para poblar `site.ts`)

**Hero** — nombre `Juan Romero`; prompt `~/portfolio`; subtítulo: "Construyo **APIs**, diseño **arquitecturas** y resuelvo problemas complejos" (en negrita = resaltado); chips: `Node.js`, `TypeScript`, `Event Sourcing`, `Sistemas Distribuidos`; disponibilidad: "Disponible para proyectos".

**Stack Técnico** (`system.modules`)
- *Core* (acento, rojo): Node.js / TypeScript · Arquitectura MVC + Vertical Slicing · Diseño de APIs REST & GraphQL
- *Advanced* (neutro): Event Sourcing · Integración con APIs externas · Diseño de frameworks propios
- *Infrastructure* (neutro): MongoDB / SQL · Optimización y performance · Manejo de concurrencia y escalabilidad

**Proyectos** (`case_studies`) — intro: "Sistemas diseñados para resolver problemas reales, con foco en escalabilidad y mantenibilidad."
1. *API Gateway Enterprise* — `production` — "Sistema de enrutamiento y balanceo de carga para microservicios con alta demanda de tráfico" — Arquitectura: Event-Driven Architecture con CQRS — Tech: Node.js, TypeScript, Redis, PostgreSQL, Docker — Decisiones: Event sourcing para auditoría completa · Circuit breaker para resiliencia · Rate limiting distribuido
2. *Logistics Framework* — `production` — "Integración unificada con múltiples carriers de mensajería (Fedex, DHL, UPS, locales)" — Arquitectura: Plugin-based Architecture con Strategy Pattern — Tech: TypeScript, MongoDB, Bull MQ, REST/SOAP — Decisiones: Abstracción de carriers mediante interfaces · Cola de procesamiento para tracking asíncrono · Webhook normalizado para actualizaciones
3. *Real-time Analytics Engine* — `active` — "Procesamiento de eventos en tiempo real para dashboards de métricas de negocio" — Arquitectura: Stream Processing con Pub/Sub — Tech: Node.js, ClickHouse, WebSockets, Redis Streams — Decisiones: Agregaciones pre-computadas para latencia mínima · Particionamiento por tenant · Replay de eventos para recálculo histórico

**Filosofía** (`philosophy.md`) — título "Forma de Trabajar"
- "Prefiero sistemas simples que escalen, no complejos que fallen" — La complejidad es el enemigo de la fiabilidad. Cada abstracción tiene un costo.
- "La arquitectura importa más que el framework" — Los frameworks cambian, las decisiones arquitectónicas perduran.
- "Diseño pensando en evolución, no solo en entrega" — El código se lee más de lo que se escribe. La mantenibilidad es una feature.
- Terminal: `$ echo $APPROACH` → `pragmatic && iterative && clean`

**Lab** (`R&D / Lab`) — título "Herramientas Propias" — intro: "Proyectos internos y herramientas que construyo para resolver problemas recurrentes."
- *Backend Framework* (En desarrollo) — "Framework propio para desarrollo rápido de APIs con arquitectura modular y plugin system" — Vertical Slicing, Auto-routing, Plugin Architecture
- *Logistics Guide Generator* (Beta) — "Sistema de generación de guías de envío compatible con múltiples proveedores de mensajería" — Multi-carrier, Batch processing, PDF Generation
- *Multi-provider Tracking* (Production) — "Agregador de tracking que unifica estados de múltiples carriers en un solo formato" — Real-time updates, Webhook normalization, Status mapping

**Contacto** — "¿Trabajamos juntos?" — "Siempre abierto a discutir proyectos interesantes, colaboraciones técnicas o simplemente hablar sobre arquitectura de software." — GitHub, LinkedIn, Email (URLs pendientes: el autor las proporcionará).
**Footer** — "Built with precision • 2026"

## Notas de comportamiento

- Los items de `projects`, `lab` y `stack.groups` son listas: agregar o quitar entradas **no** debe requerir tocar componentes.
- Número de índice `01/02/03` de `ProjectCard` se genera por posición, con ceros a la izquierda.
- El acento de `StackCard` (`primary|neutral`) mapea a clases fijas (no interpolar nombres de clase de Tailwind dinámicamente: usar un `Record` con clases completas para que el compilador las detecte).
- Status → color: todos neutros (borde `border-strong` y texto); el texto del estado lleva el significado.
- Enlaces de contacto con `rel="noopener noreferrer"` y `aria-label`.
