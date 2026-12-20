import { Download } from "lucide-react";
import { MuseumViewer } from "@/components/MuseumViewer";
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
  const titleId = `museum-${exhibit.id}-title`;
  const specs = [
    { label: labels.triangles, value: exhibit.model.triangles.toLocaleString("es-MX") },
    { label: labels.bones, value: exhibit.model.bones },
    { label: labels.animations, value: exhibit.model.animations },
    { label: labels.size, value: `${exhibit.model.sizeKb} ${labels.sizeUnit}` },
  ];
  return (
    <article id={`museum-${exhibit.id}`} aria-labelledby={titleId} data-zone={exhibit.dinosaur.color} className={cn("museum-exhibit grid items-center gap-8 border-t border-border pt-8 lg:gap-6", index % 2 === 0 ? "lg:grid-cols-[minmax(0,1.75fr)_minmax(16rem,1fr)]" : "lg:grid-cols-[minmax(16rem,1fr)_minmax(0,1.75fr)]")}>
      <div className={cn("min-w-0", index % 2 !== 0 && "lg:order-2")}>
        <MuseumViewer id={`museum-${exhibit.id}-viewer`} name={exhibit.name} config={exhibit.dinosaur} labels={labels} />
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[11px] text-muted">{labels.specimen} / {String(index + 1).padStart(2, "0")}</p>
        <h3 id={titleId} className="mt-2 text-2xl font-medium leading-snug tracking-tight">{exhibit.name}</h3>
        <p className={cn("mt-1 font-mono text-xs italic", accent.text)}>{exhibit.scientificName}</p>
        <p className="mt-2 text-sm text-muted">{exhibit.epithet}</p>
        <h4 className="mt-6 font-mono text-xs text-muted">{labels.facts}</h4>
        <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3 text-sm">
          {exhibit.facts.map((fact) => <div key={fact.label}><dt className="font-mono text-[10px] text-muted">{fact.label}</dt><dd className="mt-1 text-xs leading-relaxed">{fact.value}</dd></div>)}
        </dl>
        <p className={cn("mt-6 border-l pl-3 text-xs leading-relaxed text-muted", accent.border)}><span className={cn("mb-1 block font-mono text-[10px]", accent.text)}>{labels.trivia}</span>{exhibit.trivia}</p>
        <h4 className="mt-6 font-mono text-xs text-muted">{labels.model}</h4>
        <dl className="mt-3 grid grid-cols-2 gap-3 border-y border-border py-3 font-mono sm:grid-cols-4 lg:grid-cols-2">
          {specs.map((spec) => <div key={spec.label}><dt className="text-[10px] text-muted">{spec.label}</dt><dd className="mt-1 text-sm">{spec.value}</dd></div>)}
        </dl>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <a href={exhibit.model.file} download={exhibit.model.downloadName} aria-label={`${labels.downloadAria} ${exhibit.name}`} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-accent/40 px-3 py-2 font-mono text-xs text-accent transition-colors hover:bg-accent/10"><Download aria-hidden="true" className="size-3.5" />{labels.download}</a>
          <p className="font-mono text-[10px] text-muted"><span className="sr-only">{labels.license}: </span>{exhibit.model.license}</p>
        </div>
      </div>
    </article>
  );
}
