import { FlaskConical, Terminal } from "lucide-react";
import type { SectionContent } from "@/content/types";
import { cn } from "@/lib/utils";

interface SectionHeaderProps extends SectionContent {
  id: string;
  icon?: "flask" | "terminal";
  centered?: boolean;
}

export function SectionHeader({
  id,
  label,
  title,
  intro,
  icon,
  centered,
}: SectionHeaderProps) {
  const Icon = icon === "flask" ? FlaskConical : Terminal;

  return (
    <div data-reveal data-dinosaur-obstacle className={cn("mb-14 lg:mb-8", centered && "text-center")}>
      <p
        className={cn(
          "mb-5 flex items-center gap-3 font-mono text-sm text-accent",
          centered && "justify-center",
        )}
      >
        {icon ? (
          <Icon aria-hidden="true" className="size-4" />
        ) : (
          <span aria-hidden="true" className="h-px w-8 bg-accent/40" />
        )}
        {label}
      </p>
      <h2
        id={id}
        className="text-3xl font-bold tracking-tight text-foreground md:text-4xl"
      >
        {title}
      </h2>
      {intro && (
        <p
          className={cn(
            "mt-4 max-w-2xl leading-relaxed text-muted",
            centered && "mx-auto",
          )}
        >
          {intro}
        </p>
      )}
    </div>
  );
}
