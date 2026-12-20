import type { DinosaurBehaviorConfig } from "@/content/types";

export type DinosaurBehavior =
  | "idle" | "looking" | "walking" | "roaring"
  | "alert" | "attacking" | "recovering";

export interface DinosaurStimulus {
  nearFront: boolean;
  travel: number;
}

export interface DinosaurBehaviorFrame {
  state: DinosaurBehavior;
  elapsed: number;
  progress: number;
  agitation: number;
}

const activities = ["looking", "roaring", "walking"] as const;
const durations = { looking: 3.2, roaring: 1.25, walking: 4.4, attacking: 1.25 };
/** Roaming walks end on arrival; this only guards against a stalled stage. */
const ROAMING_WALK_LIMIT = 60;
/** Pause at an edge before turning back. */
const TURNAROUND_PAUSE = 0.9;

export function createDinosaurBehavior(config: DinosaurBehaviorConfig, roaming = false) {
  const cycle = roaming ? ["walking", "looking", "roaring"] as const : activities;
  const timings = { ...durations, walking: roaming ? ROAMING_WALK_LIMIT : config.walkSeconds ?? durations.walking };
  let state: DinosaurBehavior = "idle";
  let elapsed = 0;
  let rest = 0;
  let agitation = 0;
  let activity = 0;
  // Mid-lap: after a short pause at an edge, walk on instead of looking around.
  let resume = false;

  function enter(next: DinosaurBehavior) { state = next; elapsed = 0; }

  return {
    step(delta: number, stimulus: DinosaurStimulus): DinosaurBehaviorFrame {
      const dt = Math.max(0, Math.min(delta, 0.1));
      elapsed += dt;
      const protectedState = state === "attacking" || state === "recovering";
      if (protectedState) agitation = 0;
      else {
        agitation = Math.max(0, agitation - dt * 0.4);
        if (stimulus.nearFront) agitation += Math.min(Math.max(stimulus.travel, 0), 100) / 145;
        if (agitation >= config.agitationThreshold) enter("attacking");
        else if (agitation >= config.agitationThreshold * 0.38) {
          if (state !== "alert") enter("alert");
        } else if (state === "alert") enter("idle");
      }

      if (state === "attacking" && elapsed >= timings.attacking) enter("recovering");
      else if (state === "recovering" && elapsed >= config.recoverySeconds) {
        rest = 0;
        enter("idle");
      } else if (!protectedState && state !== "alert" && state !== "attacking") {
        if (state === "idle") {
          rest += dt;
          if (stimulus.nearFront) { resume = false; enter("looking"); }
          else if (resume && rest >= TURNAROUND_PAUSE) {
            resume = false;
            rest = 0;
            enter("walking");
          } else if (!resume && rest >= config.idleInterval) {
            rest = 0;
            enter(cycle[activity++ % cycle.length]);
          }
        } else if (elapsed >= timings[state as keyof typeof timings]) enter("idle");
      }

      const duration = state === "recovering" ? config.recoverySeconds
        : state in timings ? timings[state as keyof typeof timings] : config.idleInterval;
      return { state, elapsed, progress: Math.min(elapsed / duration, 1), agitation: Math.min(agitation / config.agitationThreshold, 1) };
    },
    /** The roaming stage reached a waypoint of its lap. */
    arrive(final: boolean) {
      if (state !== "walking") return;
      rest = 0;
      resume = !final;
      enter("idle");
    },
    reset() { state = "idle"; elapsed = 0; rest = 0; agitation = 0; resume = false; },
  };
}
