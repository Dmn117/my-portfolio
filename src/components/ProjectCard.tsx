import { ArrowUpRight, GitBranch, Layers, Server } from "lucide-react";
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
    <article className="h-full rounded-lg border border-border bg-background/60 p-6 transition-colors duration-200 hover:border-accent/40 md:p-8">
      {/* Two columns on lg keep the card short enough to share the screen with the dinosaur. */}
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div>
          <div className="flex items-start gap-4">
            <span className="hidden size-11 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-accent sm:flex">
              <Server aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h3 className="text-xl font-semibold">{project.title}</h3>
                <span
                  className={cn(
                    "rounded-md px-2 py-0.5 font-mono text-xs",
                    statusClasses[project.status].badge,
                  )}
                >
                  {statuses[project.status].project}
                </span>
              </div>
              <p className="mt-3 leading-relaxed text-muted">
                {project.description}
              </p>
            </div>
            <span aria-hidden="true" className="font-mono text-xs text-muted">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
          <div className="mt-6 rounded-md border border-border bg-surface/60 p-4">
            <p className="mb-2 flex items-center gap-2 font-mono text-xs text-muted">
              <Layers aria-hidden="true" className="size-4" />
              {ui.architecture}
            </p>
            <p className="text-sm font-semibold leading-relaxed">
              {project.architecture}
            </p>
          </div>
        </div>
        <div>
          <ul className="flex flex-wrap gap-2">
            {project.tech.map((tech) => (
              <li key={tech}>
                <SkillBatch skill={tech} />
              </li>
            ))}
          </ul>
          <p className="mb-3 mt-6 flex items-center gap-2 font-mono text-xs text-muted">
            <GitBranch aria-hidden="true" className="size-4" />
            {ui.decisions}
          </p>
          <ul className="space-y-2 text-sm leading-relaxed text-muted">
            {project.decisions.map((decision) => (
              <li key={decision} className="flex items-start gap-2">
                <ArrowUpRight
                  aria-hidden="true"
                  className="mt-1 size-3 shrink-0 text-accent"
                />
                {decision}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
