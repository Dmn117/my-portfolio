import { Download, Move3d } from "lucide-react";
import { DinosaurScene } from "@/components/decor/DinosaurScene";
import type { MuseumExhibit as MuseumExhibitItem, SiteContent } from "@/content/types";
import { dinosaurAccentClasses } from "@/lib/accent";
import { cn } from "@/lib/utils";

interface MuseumExhibitProps {
  exhibit: MuseumExhibitItem;
  index: number;
  labels: SiteContent["museum"]["labels"];
}

export function MuseumExhibit({ exhibit, index, labels }: MuseumExhibitProps) {
  const accent = dinosaurAccentClasses[exhibit.dinosaur.color];
  const titleId = `museum-${exhibit.id}`;
  const specs = [
    { label: labels.triangles, value: exhibit.model.triangles.toLocaleString("es-MX") },
    { label: labels.bones, value: exhibit.model.bones },
    { label: labels.animations, value: exhibit.model.animations },
    { label: labels.size, value: `${exhibit.model.sizeKb} ${labels.sizeUnit}` },
  ];

  return (
    <article data-reveal aria-labelledby={titleId} className="museum-exhibit">
      {/* Full-width stage so the model gets the whole container. */}
      <div aria-hidden="true" className="museum-stage hidden">
        <div className="relative flex min-h-0 flex-1 flex-col">
          <DinosaurScene config={exhibit.dinosaur} className="museum-display min-h-0 w-full flex-1" />
          <p className="pointer-events-none absolute right-0 top-0 flex items-center gap-2 font-mono text-[11px] text-muted motion-reduce:hidden">
            <Move3d className="size-3.5" />
            {labels.dragHint}
          </p>
        </div>
        <div className="relative mx-6 -mt-6 h-3 rounded-sm border border-border-strong bg-surface-2">
          <span className={cn("absolute inset-x-24 -top-px h-px", accent.glow)} />
        </div>
        <div className="mx-12 flex h-12 items-center justify-center border-x border-border bg-surface">
          <span className={cn("font-mono text-xs tracking-[0.3em]", accent.text)}>
            {exhibit.scientificName}
          </span>
        </div>
        <div className="mx-8 h-3 rounded-b-sm border border-border-strong bg-surface-2" />
      </div>

      <div className="mt-0 rounded-lg border border-border bg-surface p-5 lg:mt-6 lg:p-6">
        <span aria-hidden="true" className={cn("-mx-5 -mt-5 mb-5 block h-px lg:-mx-6 lg:-mt-6", accent.glow)} />
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs text-muted">
              {labels.specimen} #{String(index + 1).padStart(2, "0")}
            </p>
            <h3 id={titleId} className="mt-2 text-xl font-semibold leading-snug">
              {exhibit.name}
            </h3>
            <p className={cn("mt-1 font-mono text-xs italic", accent.text)}>
              {exhibit.scientificName}
            </p>
            <p className="mt-1 text-sm text-muted">{exhibit.epithet}</p>

            <h4 className="mt-6 font-mono text-xs text-muted">{labels.facts}</h4>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
              {exhibit.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="font-mono text-[11px] text-muted">{fact.label}</dt>
                  <dd className="mt-0.5 leading-snug">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col">
            <div className={cn("border-l-2 pl-3 text-sm leading-relaxed text-muted", accent.border)}>
              <span className={cn("mb-1 block font-mono text-xs", accent.text)}>
                {labels.trivia}
              </span>
              {exhibit.trivia}
            </div>

            <h4 className="mt-6 font-mono text-xs text-muted">{labels.model}</h4>
            <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border font-mono sm:grid-cols-4">
              {specs.map((spec) => (
                <div key={spec.label} className="bg-surface-2 px-3 py-2">
                  <dt className="text-[11px] text-muted">{spec.label}</dt>
                  <dd className="mt-0.5 text-sm">{spec.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
              <a
                href={exhibit.model.file}
                download={exhibit.model.downloadName}
                aria-label={`${labels.downloadAria} ${exhibit.name}`}
                className={cn(
                  "inline-flex items-center gap-2 rounded-md border px-3 py-2 font-mono text-sm transition-colors duration-200",
                  accent.button,
                )}
              >
                <Download aria-hidden="true" className="size-4" />
                {labels.download}
              </a>
              <p className="font-mono text-[11px] text-muted">
                <span className="sr-only">{labels.license}: </span>
                {exhibit.model.license}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
