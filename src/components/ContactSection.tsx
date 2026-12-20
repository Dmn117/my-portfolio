import { ArrowUpRight, Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";
import { Container } from "@/components/Container";
import { SectionHeader } from "@/components/SectionHeader";
import { siteContent } from "@/content/site";

const contactIcons = { github: GithubIcon, linkedin: LinkedinIcon, mail: Mail };
const linkClass = "inline-flex min-h-11 items-center gap-2 rounded-md border border-border-strong bg-surface px-4 py-2.5 text-sm text-muted transition-colors hover:border-accent/40 hover:text-accent disabled:cursor-default disabled:hover:border-border-strong disabled:hover:text-muted";

export function ContactSection() {
  const { contact, ui } = siteContent;
  return (
    <section id="contacto" data-accent-zone={contact.accent} aria-labelledby="contact-title" className="section-space">
      <Container>
        <div data-reveal className="grid gap-8 border-y border-border py-12 md:grid-cols-[1.15fr_1fr] md:items-center md:gap-12 md:py-16">
          <div><SectionHeader id="contact-title" {...contact} icon="terminal" /><p className="-mt-4 max-w-md text-sm leading-relaxed text-muted">{contact.text}</p></div>
          <div>
            <ul className="flex flex-wrap gap-3">
              {contact.links.map((link) => {
                const Icon = contactIcons[link.kind];
                return <li key={link.kind}>{link.href ? (
                  <a href={link.href} className={linkClass} rel="noopener noreferrer" target={link.kind === "mail" ? undefined : "_blank"}><Icon aria-hidden="true" className="size-4" />{link.label}<ArrowUpRight aria-hidden="true" className="size-3" /></a>
                ) : (
                  <button type="button" disabled title={ui.contactPending} className={linkClass}><Icon aria-hidden="true" className="size-4" />{link.label}</button>
                )}</li>;
              })}
            </ul>
            {contact.links.every((link) => !link.href) && <p className="mt-4 font-mono text-[11px] text-muted">{ui.contactPending}</p>}
          </div>
        </div>
      </Container>
    </section>
  );
}
