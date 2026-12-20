import type { StackGroup } from "@/content/types";
import { accentClasses } from "@/lib/accent";
import { icons } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface StackCardProps {
  group: StackGroup;
}

export function StackCard({ group }: StackCardProps) {
  const accent = accentClasses[group.accent];
  const Icon = icons[group.icon];

  return (
    <article
      data-reveal
      className={cn(
        "relative rounded-lg border p-6",
        accent.border,
        accent.background,
      )}
    >
      <h3 className="mb-6 flex items-center gap-3 font-mono text-base font-semibold">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-md",
            accent.icon,
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <span className="min-w-0 break-words">{group.title}</span>
      </h3>
      <ul className="space-y-3 text-sm leading-relaxed text-muted">
        {group.items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className={cn("mt-2 size-1.5 shrink-0 rounded-full", accent.dot)}
            />
            {item}
          </li>
        ))}
      </ul>
      <span
        aria-hidden="true"
        className={cn(
          "absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rounded-full ring-8 ring-background",
          accent.dot,
        )}
      />
    </article>
  );
}
