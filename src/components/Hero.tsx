import { ArrowDown, Terminal } from "lucide-react";
import { Container } from "@/components/Container";
import SkillBatch from "@/components/skill-batch/skill-batch";
import { siteContent } from "@/content/site";
import { DinosaurScene } from "@/components/decor/DinosaurScene";

export function Hero() {
  const { hero, ui } = siteContent;

  return (
    <section
      id="inicio"
      data-segment
      aria-labelledby="hero-title"
      className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-x-clip py-24 lg:pb-16 lg:pt-12"
    >
      <Container className="hero-layout relative z-10 pb-10">
        <p data-dinosaur-obstacle className="mb-6 flex items-center gap-3 font-mono text-sm text-muted">
          <Terminal aria-hidden="true" className="size-4 text-accent" />
          {hero.prompt}
        </p>
        <h1
          data-dinosaur-obstacle
          id="hero-title"
          className="max-w-3xl text-5xl font-bold tracking-tight text-foreground md:text-7xl"
        >
          {hero.name}
          <span className="hero-dot text-accent">{hero.punctuation}</span>
        </h1>
        <p data-dinosaur-obstacle className="mt-6 max-w-2xl text-2xl leading-snug text-muted md:text-3xl">
          {hero.tagline.map((part) => (
            <span
              key={part.text}
              className={part.highlight ? "text-foreground" : undefined}
            >
              {part.text}
            </span>
          ))}
        </p>
        <ul data-dinosaur-obstacle className="mt-8 flex flex-wrap gap-2">
          {hero.chips.map((chip) => (
            <li key={chip}>
              <SkillBatch skill={chip} />
            </li>
          ))}
        </ul>
        <p data-dinosaur-obstacle className="mt-12 flex items-center gap-3 text-sm text-muted">
          <span aria-hidden="true" className="relative flex size-2.5 shrink-0">
            <span className="availability-pulse absolute inset-0 rounded-full bg-accent/40" />
            <span className="relative size-2.5 rounded-full bg-accent" />
          </span>
          {hero.availability}
        </p>
      </Container>
      <DinosaurScene
        config={siteContent.decor.dinosaurs.hero}
        className="dinosaur-hero"
      />
      <a
        data-dinosaur-obstacle
        href="#skills"
        aria-label={ui.explore}
        className="hero-arrow absolute bottom-8 left-1/2 -translate-x-1/2 rounded-md p-2 text-muted transition-colors hover:text-accent"
      >
        <ArrowDown aria-hidden="true" className="size-5" />
      </a>
    </section>
  );
}
