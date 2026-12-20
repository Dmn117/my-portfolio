import type { Accent, DinosaurColor, Status } from "@/content/types";

interface AccentClasses {
  text: string;
  background: string;
  border: string;
  icon: string;
  dot: string;
  badge: string;
}

export const accentClasses = {
  primary: {
    text: "text-accent",
    background: "bg-accent/5",
    border: "border-accent/30",
    icon: "bg-accent/10 text-accent",
    dot: "bg-accent",
    badge: "bg-accent/10 text-accent",
  },
  blue: {
    text: "text-accent-blue",
    background: "bg-accent-blue/5",
    border: "border-accent-blue/30",
    icon: "bg-accent-blue/10 text-accent-blue",
    dot: "bg-accent-blue",
    badge: "bg-accent-blue/10 text-accent-blue",
  },
  orange: {
    text: "text-accent-orange",
    background: "bg-accent-orange/5",
    border: "border-accent-orange/30",
    icon: "bg-accent-orange/10 text-accent-orange",
    dot: "bg-accent-orange",
    badge: "bg-accent-orange/10 text-accent-orange",
  },
} satisfies Record<Accent, AccentClasses>;

export const statusClasses = {
  production: accentClasses.primary,
  active: accentClasses.blue,
  beta: accentClasses.blue,
  development: accentClasses.orange,
} satisfies Record<Status, AccentClasses>;

interface DinosaurAccentClasses {
  text: string;
  border: string;
  glow: string;
  button: string;
}

export const dinosaurAccentClasses = {
  red: {
    text: "text-accent-red",
    border: "border-accent-red/30",
    glow: "bg-accent-red/40",
    button: "border-accent-red/40 text-accent-red hover:bg-accent-red/10",
  },
  green: {
    text: "text-accent-green",
    border: "border-accent-green/30",
    glow: "bg-accent-green/40",
    button: "border-accent-green/40 text-accent-green hover:bg-accent-green/10",
  },
  blue: {
    text: "text-accent-blue",
    border: "border-accent-blue/30",
    glow: "bg-accent-blue/40",
    button: "border-accent-blue/40 text-accent-blue hover:bg-accent-blue/10",
  },
  orange: {
    text: "text-accent-orange",
    border: "border-accent-orange/30",
    glow: "bg-accent-orange/40",
    button: "border-accent-orange/40 text-accent-orange hover:bg-accent-orange/10",
  },
} satisfies Record<DinosaurColor, DinosaurAccentClasses>;
