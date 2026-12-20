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
    <div data-reveal data-dinosaur-obstacle="box" className={cn("mb-9", centered && "text-center")}>
      <p
        className={cn(
          "mb-3 flex items-center gap-3 font-mono text-xs text-species",
          centered && "justify-center",
        )}
      >
        {icon ? (
          <Icon aria-hidden="true" className="size-4" />
        ) : (
          <span aria-hidden="true" className="h-px w-8 bg-species/40" />
        )}
        {label}
      </p>
      <h2
        id={id}
        className="max-w-2xl text-3xl font-medium leading-tight tracking-tight text-foreground md:text-4xl"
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
