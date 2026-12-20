import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";
import { Container } from "@/components/Container";
import { SectionHeader } from "@/components/SectionHeader";
import { siteContent } from "@/content/site";

const contactIcons = { github: GithubIcon, linkedin: LinkedinIcon, mail: Mail };
const buttonClass =
  "flex size-13 items-center justify-center rounded-lg border border-border bg-surface-2 text-muted transition-colors duration-200 hover:border-accent hover:text-accent disabled:cursor-default disabled:hover:border-border disabled:hover:text-muted";

export function ContactSection() {
  const { contact, ui } = siteContent;

  return (
    <section
      id="contacto"
      data-segment
      data-accent-zone={contact.accent}
      aria-labelledby="contact-title"
      className="segment py-24 text-center md:py-32"
    >
      <Container>
        <div data-reveal>
          <SectionHeader
            id="contact-title"
            {...contact}
            icon="terminal"
            centered
          />
          <p className="mx-auto -mt-8 max-w-xl leading-relaxed text-muted lg:-mt-2">
            {contact.text}
          </p>
          <ul className="mt-8 flex justify-center gap-4">
            {contact.links.map((link) => {
              const Icon = contactIcons[link.kind];
              return (
                <li key={link.kind}>
                  {link.href ? (
                    <a
                      href={link.href}
                      aria-label={link.label}
                      className={buttonClass}
                      rel="noopener noreferrer"
                      target={link.kind === "mail" ? undefined : "_blank"}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-label={`${link.label}: ${ui.contactPending}`}
                      title={`${link.label}: ${ui.contactPending}`}
                      className={buttonClass}
                    >
                      <Icon aria-hidden="true" className="size-5" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
