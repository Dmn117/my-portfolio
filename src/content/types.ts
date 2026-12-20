/** `primary` is the brand red; other categories stay neutral so no hue competes with a species. */
export type Accent = "primary" | "neutral";

export type Status = "production" | "active" | "beta" | "development";

export type DinosaurModel = "trex" | "velociraptor" | "apatosaurus";
/** Each maps to its fixed species token, e.g. `--accent-red` for the T. rex. */
export type DinosaurColor = "red" | "indigo" | "cyan";
export type DinosaurPose = "idle" | "attack" | "walk" | "run" | "jump";
export type DinosaurJoint =
  | "head"
  | "neck"
  | "tail"
  | "hips"
  | "leftArm"
  | "rightArm"
  | "leftThigh"
  | "rightThigh"
  | "leftKnee"
  | "rightKnee";
export type Vector3Tuple = [number, number, number];

export interface DinosaurBehaviorConfig {
  idleInterval: number;
  walkSeconds?: number;
  agitationThreshold: number;
  recoverySeconds: number;
  cursorRadius: number;
}

export interface DinosaurRoamingConfig {
  width: number;
  height: number;
  /** Walk-cycle playback rate; ground speed follows from the measured stride. */
  tempo: number;
  padding: number;
  /** Punto inicial preferido como fracción del área (0–1). */
  start?: [number, number];
  widthRatio?: number;
  heightRatio?: number;
  groundPreference?: number;
}

export interface DinosaurConfig {
  model: DinosaurModel;
  color: DinosaurColor;
  pose: DinosaurPose;
  rotation: Vector3Tuple;
  position: Vector3Tuple;
  scale: number;
  phase: number;
  animate: boolean;
  behavior?: DinosaurBehaviorConfig;
  roaming?: DinosaurRoamingConfig;
  /** Lets visitors spin the model by dragging (museum pedestals). */
  interactive?: boolean;
  joints?: Partial<Record<DinosaurJoint, Vector3Tuple>>;
}

export type IconName =
  "box" | "layers" | "server" | "package" | "wrench" | "rocket";

export interface SectionContent {
  label: string;
  title: string;
  intro?: string;
}

export interface StackGroup {
  title: string;
  icon: IconName;
  accent: Accent;
  items: string[];
}

/** An external page for a project or a tool: its repository, its package. */
export interface ItemLink {
  label: string;
  href: string;
}

export interface ProjectItem {
  title: string;
  status: Status;
  description: string;
  architecture: string;
  tech: string[];
  decisions: string[];
  isMock?: boolean;
  links?: ItemLink[];
  featured?: boolean;
  headline?: string;
  flow?: {
    entry: string;
    core: string;
    outputs: string[];
    caption: string;
  };
}

export interface PhilosophyQuote {
  text: string;
  note: string;
}

export interface LabItem {
  title: string;
  icon: IconName;
  description: string;
  status: Status;
  tags: string[];
  isMock?: boolean;
  links?: ItemLink[];
}

export interface ContactLink {
  kind: "github" | "linkedin" | "mail";
  href: string | null;
  label: string;
}

export interface MuseumFact {
  label: string;
  value: string;
}

export interface MuseumExhibit {
  id: string;
  name: string;
  scientificName: string;
  epithet: string;
  facts: MuseumFact[];
  trivia: string;
  model: {
    file: string;
    downloadName: string;
    triangles: number;
    bones: number;
    animations: number;
    sizeKb: number;
    license: string;
  };
  dinosaur: DinosaurConfig;
}

export interface SiteContent {
  metadata: {
    title: string;
    description: string;
  };
  brand: { logo: string; open: string; close: string };
  nav: { label: string; href: string }[];
  hero: {
    prompt: string;
    name: string;
    nameLines: string[];
    punctuation: string;
    tagline: { text: string; highlight?: boolean }[];
    chips: string[];
    availability: string;
    role: string;
    description: string;
    primaryAction: { label: string; href: string };
    secondaryAction: { label: string; href: string };
    resident: { name: string; note: string; link: string; href: string };
  };
  stack: SectionContent & { groups: StackGroup[] };
  projects: SectionContent & { items: ProjectItem[] };
  philosophy: SectionContent & {
    quotes: PhilosophyQuote[];
    terminal: { command: string; output: string };
  };
  lab: SectionContent & { items: LabItem[] };
  /** `accent` pins the ambient colour while Contact is on screen, whatever dinosaur is nearest. */
  contact: SectionContent & { text: string; links: ContactLink[]; accent?: DinosaurColor };
  museum: SectionContent & {
    exhibits: MuseumExhibit[];
    labels: {
      specimen: string;
      facts: string;
      trivia: string;
      model: string;
      triangles: string;
      bones: string;
      animations: string;
      size: string;
      sizeUnit: string;
      license: string;
      download: string;
      dragHint: string;
      downloadAria: string;
      rotateLeft: string;
      rotateRight: string;
      resetView: string;
      viewer: string;
      staticView: string;
      collection: string;
    };
  };
  footer: { prompt: string; text: string; note: string; top: string };
  statuses: Record<Status, { project: string; lab: string }>;
  ui: {
    skipLink: string;
    navigation: string;
    home: string;
    architecture: string;
    decisions: string;
    labBadge: string;
    terminalPrompt: string;
    contactPending: string;
    locale: string;
    menu: string;
    mockBadge: string;
    mockNote: string;
    motion: { pause: string; resume: string; reduced: string };
  };
  decor: {
    dinosaurs: {
      hero: DinosaurConfig;
      projects: DinosaurConfig;
      philosophy: DinosaurConfig;
    };
  };
}
