import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/Container";
import { MobileNav } from "@/components/MobileNav";
import { MotionToggle } from "@/components/MotionToggle";
import { siteContent } from "@/content/site";

export function SiteNav() {
  const { brand, nav, ui } = siteContent;
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
      <Container className="flex h-16 items-center gap-3">
        <a href="#inicio" aria-label={`${brand.logo}: ${ui.home}`} className="mr-auto shrink-0 rounded-sm font-mono text-sm text-accent">
          {brand.open}<span className="text-foreground">{brand.logo}</span> {brand.close}
        </a>
        <nav aria-label={ui.navigation} className="mr-4 hidden md:block">
          <ul className="flex items-center gap-6 text-sm text-muted">
            {nav.map((link, index) => (
              <li key={link.href}>
                <a href={link.href} className={index === nav.length - 1 ? "flex min-h-11 items-center gap-1.5 rounded-sm text-accent" : "flex min-h-11 items-center rounded-sm border-b-2 border-transparent pt-0.5 transition-[color] hover:text-foreground aria-[current=location]:border-zone aria-[current=location]:text-foreground"}>
                  {link.label}{index === nav.length - 1 && <ArrowUpRight aria-hidden="true" className="size-3.5" />}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <MotionToggle labels={ui.motion} />
        <MobileNav links={nav} label={ui.menu} navigationLabel={ui.navigation} />
      </Container>
    </header>
  );
}
