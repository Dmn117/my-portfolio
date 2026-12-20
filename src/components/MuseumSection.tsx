import { Container } from "@/components/Container";
import { MuseumExhibit } from "@/components/MuseumExhibit";
import { SectionHeader } from "@/components/SectionHeader";
import { siteContent } from "@/content/site";

export function MuseumSection() {
  const { museum } = siteContent;
  return (
    <section id="museo" aria-labelledby="museum-title" className="section-space pb-20 md:pb-28">
      <Container>
        <SectionHeader id="museum-title" {...museum} />
        <nav aria-label={museum.labels.collection} className="mb-12">
          <ul className="flex flex-wrap gap-3">
            {museum.exhibits.map((exhibit, index) => <li key={exhibit.id}><a href={`#museum-${exhibit.id}`} className="inline-flex min-h-11 items-center gap-3 rounded-md border border-border px-3 py-2 font-mono text-xs text-muted transition-colors hover:border-accent/40 hover:text-accent"><span aria-hidden="true" className="text-muted">{String(index + 1).padStart(2, "0")}</span>{exhibit.name}</a></li>)}
          </ul>
        </nav>
        <ul className="space-y-16 md:space-y-20">
          {museum.exhibits.map((exhibit, index) => <li key={exhibit.id}><MuseumExhibit exhibit={exhibit} index={index} labels={museum.labels} /></li>)}
        </ul>
      </Container>
    </section>
  );
}
