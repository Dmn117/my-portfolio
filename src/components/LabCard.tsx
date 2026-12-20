import { ItemLinks } from "@/components/ItemLinks";
import { siteContent } from "@/content/site";
import type { LabItem } from "@/content/types";
import { statusClasses } from "@/lib/accent";
import { icons } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface LabCardProps {
  item: LabItem;
}

export function LabCard({ item }: LabCardProps) {
  const Icon = icons[item.icon];

  return (
    <article
      data-reveal
      className="relative flex flex-col rounded-lg border border-dashed border-accent/30 bg-surface/90 p-6 transition-colors duration-200 hover:border-accent/60"
    >
      <span className="absolute -top-2.5 left-4 rounded-sm border border-accent/30 bg-background px-2 font-mono text-[10px] leading-5 text-accent">
        {siteContent.ui.labBadge}
      </span>
      <span className="mb-5 flex size-11 items-center justify-center rounded-md bg-surface-2 text-accent">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <h3 className="text-xl font-semibold leading-snug">{item.title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {item.description}
      </p>
      <p className="mt-5 flex items-center gap-2 font-mono text-xs text-muted">
        <span
          aria-hidden="true"
          className={cn(
            "size-2 shrink-0 rounded-full",
            statusClasses[item.status].dot,
          )}
        />
        {item.isMock ? siteContent.ui.mockBadge : siteContent.statuses[item.status].lab}
      </p>
      <ul className="mt-5 space-y-2 font-mono text-xs leading-relaxed text-muted">
        {item.tags.map((tag) => (
          <li key={tag}>
            <span className="box-decoration-clone rounded-sm bg-surface-2 px-1.5 py-0.5">
              {tag}
            </span>
          </li>
        ))}
      </ul>
      <ItemLinks links={item.links} owner={item.title} className="mt-auto pt-5" />
    </article>
  );
}
