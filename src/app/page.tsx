import { Container } from "@/components/Container";
import { ContactSection } from "@/components/ContactSection";
import { DinosaurSectionHeader } from "@/components/DinosaurSectionHeader";
import { MuseumSection } from "@/components/MuseumSection";
import { Hero } from "@/components/Hero";
import { LabCard } from "@/components/LabCard";
import { ProjectsSection } from "@/components/ProjectsSection";
import { QuoteBlock } from "@/components/QuoteBlock";
import { SectionHeader } from "@/components/SectionHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import { StackSection } from "@/components/StackSection";
import { TerminalBlock } from "@/components/TerminalBlock";
import { ZoneFollower } from "@/components/ZoneFollower";
import { siteContent } from "@/content/site";
import { speciesScope } from "@/lib/accent";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const { philosophy, lab, ui, decor } = siteContent;
  return (
    <>
      <a href="#contenido" className="skip-link">{ui.skipLink}</a>
      <SiteNav />
      <main id="contenido" tabIndex={-1} className="layer-content outline-none">
        <Hero />
        <ProjectsSection />
        <section id="filosofia" aria-labelledby="philosophy-title" className={cn("section-space relative overflow-x-clip", speciesScope[decor.dinosaurs.philosophy.color])}>
          <DinosaurSectionHeader id="philosophy-title" {...philosophy} dinosaur={decor.dinosaurs.philosophy} />
          <Container className="relative z-10">
            <div data-dinosaur-obstacle="box" className="grid gap-8 lg:grid-cols-3 lg:gap-6">
              {philosophy.quotes.map((quote) => <QuoteBlock key={quote.text} quote={quote} />)}
            </div>
            <div data-dinosaur-obstacle="box"><TerminalBlock /></div>
          </Container>
        </section>
        <StackSection />
        <section id="lab" aria-labelledby="lab-title" className="section-space">
          <Container>
            <SectionHeader id="lab-title" {...lab} icon="flask" />
            <div className="grid gap-6 md:grid-cols-3">{lab.items.map((item) => <LabCard key={item.title} item={item} />)}</div>
          </Container>
        </section>
        <ContactSection />
        <MuseumSection />
      </main>
      <SiteFooter />
      <ZoneFollower />
    </>
  );
}
