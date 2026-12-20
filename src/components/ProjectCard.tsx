import { ArrowDown, ChevronDown, GitBranch, Layers } from "lucide-react";
import { ItemLinks } from "@/components/ItemLinks";
import SkillBatch from "@/components/skill-batch/skill-batch";
import { siteContent } from "@/content/site";
import type { ProjectItem } from "@/content/types";
import { statusClasses } from "@/lib/accent";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const { ui, statuses } = siteContent;
  return (
    <details data-dinosaur-obstacle="box" className="project-disclosure group rounded-lg border border-border bg-surface/95 transition-colors open:border-border-strong hover:border-accent/40" open={project.featured || undefined}>
      <summary className="flex min-h-20 list-none items-center gap-4 px-5 py-5 md:px-7">
        <span aria-hidden="true" className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h3 className="text-base font-medium tracking-tight md:text-lg">{project.title}</h3>
            <span className={cn("rounded-sm px-2 py-0.5 font-mono text-[10px]", project.isMock ? "bg-surface-2 text-muted" : statusClasses[project.status].badge)}>
              {project.isMock ? ui.mockBadge : statuses[project.status].project}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted group-open:hidden">{project.architecture}</p>
        </div>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="grid gap-7 border-t border-border px-5 py-6 md:px-7 lg:grid-cols-2 lg:gap-10">
        <div>
          {project.headline && <p className="max-w-sm text-2xl font-medium leading-tight tracking-tight md:text-3xl">{project.headline}</p>}
          <p className={cn("text-sm leading-relaxed text-muted", project.headline && "mt-4")}>{project.description}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {project.tech.map((tech) => <li key={tech}><SkillBatch skill={tech} /></li>)}
          </ul>
          <p className="mt-6 flex items-center gap-2 font-mono text-xs text-muted"><GitBranch aria-hidden="true" className="size-3.5" />{ui.decisions}</p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
            {project.decisions.map((decision) => <li key={decision} className="flex gap-2"><span aria-hidden="true" className="text-accent">↗</span>{decision}</li>)}
          </ul>
          <ItemLinks links={project.links} owner={project.title} className="mt-6" />
        </div>
        <div className="flex flex-col justify-center">
          <p className="mb-3 flex items-center gap-2 font-mono text-xs text-muted"><Layers aria-hidden="true" className="size-3.5" />{ui.architecture}</p>
          {project.flow ? (
            <figure className="architecture-flow">
              <div className="flow-node">{project.flow.entry}</div>
              <ArrowDown aria-hidden="true" className="mx-auto my-3 size-4 text-muted" />
              <div className="flow-node flow-node-core text-accent">{project.flow.core}</div>
              <ArrowDown aria-hidden="true" className="mx-auto my-3 size-4 text-muted" />
              <ul className="flex flex-wrap gap-2">{project.flow.outputs.map((output) => <li key={output} className="flow-node min-w-0 flex-1">{output}</li>)}</ul>
              <figcaption className="mt-4 font-mono text-[11px] leading-relaxed text-muted">{project.flow.caption}</figcaption>
            </figure>
          ) : <p className="rounded-md border border-border bg-background p-5 text-sm font-medium leading-relaxed">{project.architecture}</p>}
        </div>
      </div>
    </details>
  );
}
