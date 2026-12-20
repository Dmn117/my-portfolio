import type { Accent, DinosaurColor, Status } from "@/content/types";

interface AccentClasses {
  text: string;
  background: string;
  border: string;
  icon: string;
  dot: string;
  badge: string;
}

/**
 * Colour comes in three layers (docs/DESIGN.md §2): the brand red for anything
 * interactive, the species colour of a section, and the ambient `--zone` that
 * follows the scroll. Categories and states take no hue of their own, so none
 * competes with a dinosaur or reads as a link.
 */
export const accentClasses = {
  primary: {
    text: "text-accent",
    background: "bg-accent/5",
    border: "border-accent/30",
    icon: "bg-accent/10 text-accent",
    dot: "bg-accent",
    badge: "bg-accent/10 text-accent",
  },
  neutral: {
    text: "text-foreground",
    background: "bg-surface/60",
    border: "border-border-strong",
    icon: "bg-surface-2 text-foreground",
    dot: "bg-muted",
    badge: "border border-border-strong text-foreground",
  },
} satisfies Record<Accent, AccentClasses>;

export const statusClasses = {
  production: accentClasses.neutral,
  active: accentClasses.neutral,
  beta: accentClasses.neutral,
  development: accentClasses.neutral,
} satisfies Record<Status, AccentClasses>;

interface DinosaurAccentClasses {
  text: string;
  border: string;
  glow: string;
  /** Museum download link: the one interactive element in a species colour. */
  button: string;
}

export const dinosaurAccentClasses = {
  red: {
    text: "text-accent-red",
    border: "border-accent-red/30",
    glow: "bg-accent-red/40",
    button: "border-accent-red/40 text-accent-red hover:bg-accent-red/10",
  },
  indigo: {
    text: "text-accent-indigo",
    border: "border-accent-indigo/30",
    glow: "bg-accent-indigo/40",
    button: "border-accent-indigo/40 text-accent-indigo hover:bg-accent-indigo/10",
  },
  cyan: {
    text: "text-accent-cyan",
    border: "border-accent-cyan/30",
    glow: "bg-accent-cyan/40",
    button: "border-accent-cyan/40 text-accent-cyan hover:bg-accent-cyan/10",
  },
} satisfies Record<DinosaurColor, DinosaurAccentClasses>;

/** Sets `--species` on a section with a dinosaur, read only by its label. */
export const speciesScope = {
  red: "[--species:var(--accent-red)]",
  indigo: "[--species:var(--accent-indigo)]",
  cyan: "[--species:var(--accent-cyan)]",
} satisfies Record<DinosaurColor, string>;

/** CSS custom property holding each species colour. */
export const speciesTokens = {
  red: "--accent-red",
  indigo: "--accent-indigo",
  cyan: "--accent-cyan",
} satisfies Record<DinosaurColor, string>;
