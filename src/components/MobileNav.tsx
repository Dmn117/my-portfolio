"use client";

import { Menu, ArrowUpRight } from "lucide-react";
import { useRef } from "react";

interface MobileNavProps {
  links: { href: string; label: string }[];
  label: string;
  navigationLabel: string;
}

export function MobileNav({ links, label, navigationLabel }: MobileNavProps) {
  const details = useRef<HTMLDetailsElement>(null);
  return (
    <details ref={details} className="mobile-menu md:hidden" onKeyDown={(event) => {
      if (event.key === "Escape" && details.current?.open) {
        details.current.open = false;
        details.current.querySelector("summary")?.focus();
      }
    }}>
      <summary className="flex size-11 list-none items-center justify-center rounded-md border border-border bg-surface text-muted">
        <span className="sr-only">{label}</span><Menu aria-hidden="true" className="size-5" />
      </summary>
      <nav aria-label={navigationLabel} className="absolute inset-x-0 top-16 border-b border-border bg-background px-6 py-4">
        <ul className="mx-auto max-w-4xl">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => { if (details.current) details.current.open = false; }} className="flex min-h-12 items-center justify-between border-b border-border px-2 text-sm text-muted hover:text-accent aria-[current=location]:text-foreground">
                {link.label}<ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
