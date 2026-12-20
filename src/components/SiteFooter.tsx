import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/Container";
import { siteContent } from "@/content/site";

export function SiteFooter() {
  const { footer } = siteContent;
  return (
    <footer className="layer-content">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border py-7 font-mono text-[11px] text-muted">
          <p><span className="mr-2 text-accent">{footer.prompt}</span>{footer.text}</p>
          <p>{footer.note}</p>
          <a href="#inicio" className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-accent">{footer.top}<ArrowUpRight aria-hidden="true" className="size-3.5" /></a>
        </div>
      </Container>
    </footer>
  );
}
