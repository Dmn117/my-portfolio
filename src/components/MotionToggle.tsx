"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { isMotionPaused, isSystemMotionReduced, restoreMotionPreference, setMotionPaused, subscribeMotion, subscribeSystemMotion } from "@/lib/motion";

interface MotionToggleProps {
  labels: { pause: string; resume: string; reduced: string };
}

const serverSnapshot = () => false;

export function MotionToggle({ labels }: MotionToggleProps) {
  const manual = useSyncExternalStore(subscribeMotion, isMotionPaused, serverSnapshot);
  const reduced = useSyncExternalStore(subscribeSystemMotion, isSystemMotionReduced, serverSnapshot);
  const paused = manual || reduced;
  const label = reduced ? labels.reduced : paused ? labels.resume : labels.pause;
  const Icon = paused ? Play : Pause;
  useEffect(restoreMotionPreference, []);

  return (
    <button type="button" aria-label={label} aria-pressed={paused} title={label} disabled={reduced} onClick={() => setMotionPaused(!manual)} className="flex size-11 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-muted transition-colors hover:border-accent/50 hover:text-accent disabled:cursor-default">
      <Icon aria-hidden="true" className="size-4" />
    </button>
  );
}
