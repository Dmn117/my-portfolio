import { Container } from "@/components/Container";
import { DinosaurSectionHeader } from "@/components/DinosaurSectionHeader";
import { ProjectCard } from "@/components/ProjectCard";
import { siteContent } from "@/content/site";
import { speciesScope } from "@/lib/accent";
import { cn } from "@/lib/utils";

export function ProjectsSection() {
  const { projects, decor, ui } = siteContent;
  const ordered = [...projects.items.filter((item) => item.featured), ...projects.items.filter((item) => !item.featured)];
  return (
    <section id="proyectos" aria-labelledby="projects-title" className={cn("section-space relative overflow-x-clip", speciesScope[decor.dinosaurs.projects.color])}>
      <DinosaurSectionHeader id="projects-title" {...projects} dinosaur={decor.dinosaurs.projects} />
      <Container className="relative z-10">
        {projects.items.some((item) => item.isMock) && <p data-dinosaur-obstacle="box" className="mb-7 border-l border-border-strong pl-4 text-xs leading-relaxed text-muted">{ui.mockNote}</p>}
        <div className="space-y-3">
          {ordered.map((project, index) => <ProjectCard key={project.title} project={project} index={index} />)}
        </div>
      </Container>
    </section>
  );
}
