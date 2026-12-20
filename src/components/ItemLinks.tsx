import { ArrowUpRight } from "lucide-react";
import type { ItemLink } from "@/content/types";
import { cn } from "@/lib/utils";

interface ItemLinksProps {
  links?: ItemLink[];
  /** Names the item in each link, so screen readers hear "GitHub: ftp2sftp". */
  owner: string;
  className?: string;
}

export function ItemLinks({ links, owner, className }: ItemLinksProps) {
  if (!links?.length) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-5 gap-y-2", className)}>
      {links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label}: ${owner}`}
            className="inline-flex min-h-8 items-center gap-1.5 font-mono text-xs text-muted underline-offset-4 transition-colors hover:text-accent hover:underline"
          >
            {link.label}
            <ArrowUpRight aria-hidden="true" className="size-3" />
          </a>
        </li>
      ))}
    </ul>
  );
}
