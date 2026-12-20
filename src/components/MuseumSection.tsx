import { Container } from "@/components/Container";
import { MuseumExhibit } from "@/components/MuseumExhibit";
import { SectionHeader } from "@/components/SectionHeader";
import { siteContent } from "@/content/site";

export function MuseumSection() {
  const { museum } = siteContent;

  return (
    <section id="museo" aria-labelledby="museum-title" className="pb-24 md:pb-32">
      <Container>
        {/* Entrance: the title gets a screen of its own before the exhibits. */}
        <div data-segment className="segment">
          <SectionHeader id="museum-title" {...museum} />
        </div>
        <ul className="space-y-12 lg:space-y-0">
          {museum.exhibits.map((exhibit, index) => (
            <li key={exhibit.id} data-segment>
              <MuseumExhibit exhibit={exhibit} index={index} labels={museum.labels} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
