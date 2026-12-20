import { Container } from "@/components/Container";
import { siteContent } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="layer-content">
      <Container>
        <p className="border-t border-border py-8 text-center font-mono text-xs text-muted">
          <span className="mr-2 text-accent">{siteContent.footer.prompt}</span>
          {siteContent.footer.text}
        </p>
      </Container>
    </footer>
  );
}
