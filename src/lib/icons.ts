import { Box, Layers, Package, Rocket, Server, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { IconName } from "@/content/types";

export const icons = {
  box: Box,
  layers: Layers,
  server: Server,
  package: Package,
  wrench: Wrench,
  rocket: Rocket,
} satisfies Record<IconName, LucideIcon>;
