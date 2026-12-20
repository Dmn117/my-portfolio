import { Container } from "@/components/Container";
import { siteContent } from "@/content/site";

export function SiteNav() {
  const { brand, nav, ui } = siteContent;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6">
        <a
          href="#inicio"
          aria-label={`${brand.logo}: ${ui.home}`}
          className="shrink-0 rounded-sm font-mono text-sm text-accent"
        >
          {brand.open}
          <span className="text-foreground">{brand.logo}</span> {brand.close}
        </a>
        <nav
          aria-label={ui.navigation}
          className="nav-links min-w-0 overflow-x-auto py-2"
        >
          <ul className="flex w-max items-center gap-5 text-sm text-muted md:gap-7">
            {nav.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="block rounded-sm py-1 transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
