import { Container } from "@/components/Container";
import { DinosaurScene } from "@/components/decor/DinosaurScene";
import { DinosaurStill } from "@/components/decor/DinosaurStill";
import { SectionHeader } from "@/components/SectionHeader";
import type { DinosaurConfig, SectionContent } from "@/content/types";

interface DinosaurSectionHeaderProps extends SectionContent {
  id: string;
  dinosaur: DinosaurConfig;
}

export function DinosaurSectionHeader({ dinosaur, ...heading }: DinosaurSectionHeaderProps) {
  return (
    <div className="dinosaur-intro relative">
      <Container className="dinosaur-intro-layout relative">
        <div className="dinosaur-intro-copy relative z-10">
          <SectionHeader {...heading} />
        </div>
        <DinosaurStill model={dinosaur.model} color={dinosaur.color} className="dinosaur-intro-still relative z-10 lg:hidden" />
      </Container>
      <DinosaurScene config={dinosaur} className="dinosaur-aside" />
    </div>
  );
}
