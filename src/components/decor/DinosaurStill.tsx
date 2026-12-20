import Image from "next/image";
import type { DinosaurColor, DinosaurModel } from "@/content/types";
import { dinosaurModels } from "@/lib/dinosaurs/models";
import { cn } from "@/lib/utils";

interface DinosaurStillProps {
  model: DinosaurModel;
  color: DinosaurColor;
  museum?: boolean;
  className?: string;
}

export function DinosaurStill({ model, color, museum = false, className }: DinosaurStillProps) {
  return (
    <Image aria-hidden="true" alt="" data-dinosaur-color={color} src={museum ? dinosaurModels[model].museumPreviewUrl : dinosaurModels[model].previewUrl} width={740} height={museum ? 448 : 400} unoptimized className={cn("pointer-events-none h-auto w-full select-none", className)} />
  );
}
