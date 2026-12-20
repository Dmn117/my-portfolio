import { AccentFollower } from "@/components/AccentFollower";
import { Container } from "@/components/Container";
import { ContactSection } from "@/components/ContactSection";
import { DinosaurScene } from "@/components/decor/DinosaurScene";
import { MuseumSection } from "@/components/MuseumSection";
import { Hero } from "@/components/Hero";
import { LabCard } from "@/components/LabCard";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectCarousel } from "@/components/ProjectCarousel";
import { QuoteBlock } from "@/components/QuoteBlock";
import { SectionHeader } from "@/components/SectionHeader";
import { SegmentScroller } from "@/components/SegmentScroller";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import { StackSection } from "@/components/StackSection";
import { TerminalBlock } from "@/components/TerminalBlock";
import { siteContent } from "@/content/site";

export default function HomePage() {
  const { projects, philosophy, lab, ui, decor } = siteContent;

  return (
    <>
      <a href="#contenido" className="skip-link">
        {ui.skipLink}
      </a>
      <SiteNav />
      <main id="contenido" tabIndex={-1} className="layer-content outline-none">
        <Hero />
        <StackSection />
        <section
          id="proyectos"
          data-segment
          aria-labelledby="projects-title"
          className="segment dinosaur-lane relative overflow-x-clip py-24 md:py-32 lg:pt-12"
        >
          <Container className="relative z-10">
            <SectionHeader id="projects-title" {...projects} />
            <ProjectCarousel>
              {projects.items.map((project, index) => (
                <ProjectCard
                  key={project.title}
                  project={project}
                  index={index}
                />
              ))}
            </ProjectCarousel>
          </Container>
          <DinosaurScene
            config={decor.dinosaurs.projects}
            className="dinosaur-roaming"
          />
        </section>
        <section
          id="filosofia"
          data-segment
          aria-labelledby="philosophy-title"
          className="segment dinosaur-lane relative overflow-x-clip py-24 md:py-32 lg:pt-12"
        >
          <Container className="relative z-10">
            <SectionHeader id="philosophy-title" {...philosophy} />
            <div className="grid gap-8 lg:grid-cols-3 lg:gap-6">
              {philosophy.quotes.map((quote) => (
                <QuoteBlock key={quote.text} quote={quote} />
              ))}
            </div>
            <TerminalBlock />
          </Container>
          <DinosaurScene
            config={decor.dinosaurs.philosophy}
            className="dinosaur-roaming"
          />
        </section>
        <section
          id="lab"
          data-segment
          aria-labelledby="lab-title"
          className="segment py-24 md:py-32"
        >
          <Container>
            <SectionHeader id="lab-title" {...lab} icon="flask" />
            <div className="grid gap-6 md:grid-cols-3">
              {lab.items.map((item) => (
                <LabCard key={item.title} item={item} />
              ))}
            </div>
          </Container>
        </section>
        <ContactSection />
        <MuseumSection />
      </main>
      <SiteFooter />
      <SegmentScroller />
      <AccentFollower />
    </>
  );
}
