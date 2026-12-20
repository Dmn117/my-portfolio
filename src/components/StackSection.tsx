import { Database, GitBranch, Zap } from "lucide-react";
import { Container } from "@/components/Container";
import { SectionHeader } from "@/components/SectionHeader";
import { StackCard } from "@/components/StackCard";
import { siteContent } from "@/content/site";

export function StackSection() {
  const { stack } = siteContent;

  return (
    <section
      id="skills"
      data-segment
      aria-labelledby="skills-title"
      className="segment py-24 md:py-32"
    >
      <Container>
        <SectionHeader id="skills-title" {...stack} />
        <div className="grid gap-6 md:grid-cols-3">
          {stack.groups.map((group) => (
            <StackCard key={group.title} group={group} />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="mx-auto mt-7 flex max-w-xs items-center gap-6 text-muted"
        >
          <Database className="size-4 shrink-0" />
          <span className="h-px flex-1 bg-border" />
          <Zap className="size-4 shrink-0 text-accent" />
          <span className="h-px flex-1 bg-border" />
          <GitBranch className="size-4 shrink-0" />
        </div>
      </Container>
    </section>
  );
}
