import { ArrowDownRight, ArrowUpRight, Terminal } from "lucide-react";
import { Container } from "@/components/Container";
import { DinosaurScene } from "@/components/decor/DinosaurScene";
import { DinosaurStill } from "@/components/decor/DinosaurStill";
import { siteContent } from "@/content/site";

export function Hero() {
  const { hero, decor } = siteContent;
  return (
    <section id="inicio" aria-labelledby="hero-title" className="hero-section relative overflow-x-clip">
      <Container className="hero-layout relative">
        <div data-dinosaur-obstacle="box" className="hero-copy relative z-10">
          <p className="mb-7 flex flex-wrap items-center gap-2.5 font-mono text-xs text-muted">
            <Terminal aria-hidden="true" className="size-4 text-accent" />{hero.prompt}
            <span aria-hidden="true" className="mx-1 text-border-strong">/</span>{hero.role}
          </p>
          <h1 id="hero-title" className="hero-name font-semibold tracking-tight">
            {hero.nameLines.map((line, index) => (
              <span key={line} className="block">{line}{index === hero.nameLines.length - 1 && <span className="hero-dot text-accent">{hero.punctuation}</span>}</span>
            ))}
          </h1>
          <p className="mt-7 text-2xl leading-snug tracking-tight text-muted md:text-[1.75rem]">
            {hero.tagline.map((part) => <span key={part.text} className={part.highlight ? "block text-foreground" : "block"}>{part.text}</span>)}
          </p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{hero.description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href={hero.primaryAction.href} className="inline-flex min-h-11 items-center gap-4 rounded-md border border-accent/40 bg-accent/5 px-4 py-2.5 text-sm text-accent transition-colors hover:border-accent hover:bg-accent/10">
              {hero.primaryAction.label}<ArrowDownRight aria-hidden="true" className="size-4" />
            </a>
            <a href={hero.secondaryAction.href} className="inline-flex min-h-11 items-center gap-2 border-b border-border-strong text-sm text-foreground transition-colors hover:text-accent">
              {hero.secondaryAction.label}<ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
          </div>
          <p className="mt-7 flex items-center gap-2.5 text-xs text-muted">
            <span aria-hidden="true" className="relative flex size-1.5"><span className="availability-pulse absolute inset-0 rounded-full bg-accent/40" /><span className="relative size-1.5 rounded-full bg-accent" /></span>
            {hero.availability}
          </p>
        </div>
        <div className="hero-resident relative z-10">
          <DinosaurStill model={decor.dinosaurs.hero.model} color={decor.dinosaurs.hero.color} className="mx-auto mb-2 max-w-sm lg:hidden" />
          <div data-dinosaur-obstacle="box" className="border-t border-border pt-3">
            <p className="font-mono text-xs text-accent">{hero.resident.name}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{hero.resident.note}</p>
            <a href={hero.resident.href} className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs text-muted transition-colors hover:text-accent">
              {hero.resident.link}<ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>
          </div>
        </div>
        <ul data-dinosaur-obstacle="box" className="hero-traits relative z-10 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] text-muted">
          {hero.chips.map((chip) => <li key={chip} className="flex items-center gap-2"><span aria-hidden="true" className="text-accent">·</span>{chip}</li>)}
        </ul>
      </Container>
      <DinosaurScene config={decor.dinosaurs.hero} className="dinosaur-hero" />
    </section>
  );
}
