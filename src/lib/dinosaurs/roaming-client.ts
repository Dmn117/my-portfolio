import type { DinosaurRoamingConfig } from "@/content/types";
import { ROAMING_PROFILE, createRoamingArea, headingDelta } from "./roaming";
import type { RoamingPoint, RoamingRect } from "./roaming";

// Seconds to reach cruising speed and to come to a halt. Short ramps keep the
// walk cycle (which fades in over ~0.25 s) in step with the body.
const RAMP_IN = 0.35;
const RAMP_OUT = 0.45;
const BRAKE_MS = 420;
const EASE_IN = "cubic-bezier(0.11, 0, 0.5, 0)";
const EASE_OUT = "cubic-bezier(0.5, 1, 0.89, 1)";

export function createDinosaurRoamingStage(
  host: HTMLElement,
  config: DinosaurRoamingConfig,
  initialHeading: number,
  onHeading: (degrees: number) => void,
  /** Reached a waypoint; `final` closes the lap back at the centre. */
  onArrive: (final: boolean) => void = () => {},
) {
  const actor = document.createElement("div");
  actor.className = "dinosaur-actor absolute left-0 top-0";
  host.replaceChildren(actor);
  let area: ReturnType<typeof createRoamingArea> | undefined;
  let position: RoamingPoint = { x: 0, y: 0 };
  let route: RoamingPoint[] = [];
  let animation: Animation | null = null;
  let segment: { from: RoamingPoint; to: RoamingPoint; glide?: boolean } | null = null;
  let heading = Math.sign(initialHeading || 1) * ROAMING_PROFILE;
  let walking = false;
  let visible = false;
  let reduced = true;
  let disposed = false;
  let width = 0;
  let height = 0;
  // Pixels per second at this scale; set from the measured stride.
  let speed = 0;
  let stageSize = { width: 0, height: 0 };
  // Until the first walk, re-measuring re-centres it (entrance animations
  // can shift obstacles while the page loads).
  let started = false;

  function transform(point: RoamingPoint) {
    return `translate3d(${point.x - width / 2}px, ${point.y - height / 2}px, 0)`;
  }

  function current() {
    if (!animation) return position;
    // The rendered transform is the truth, whatever easing the frames used.
    const matrix = new DOMMatrixReadOnly(getComputedStyle(actor).transform);
    return { x: matrix.m41 + width / 2, y: matrix.m42 + height / 2 };
  }

  function stop() {
    if (animation) {
      position = current();
      // Pausing (hidden, reduced motion) must not drop the waypoint being walked to.
      if (segment && !segment.glide && Math.abs(segment.to.x - position.x) > 1) route.unshift(segment.to);
      actor.style.transform = transform(position);
      animation.onfinish = null;
      animation.cancel();
    }
    animation = null;
    segment = null;
  }

  function finish(end: RoamingPoint, next: () => void) {
    return () => {
      position = end;
      actor.style.transform = transform(position);
      animation?.cancel();
      animation = null;
      segment = null;
      next();
    };
  }

  /** Decelerates over a short distance instead of freezing mid-stride. */
  function brake() {
    if (!animation || !segment) { stop(); return; }
    const timing = animation.effect?.getComputedTiming();
    // Still turning on the spot (inside the start delay): just stay put.
    const turningInPlace = Number(timing?.localTime ?? 0) < Number(timing?.delay ?? 0);
    const from = current();
    const direction = Math.sign(segment.to.x - from.x);
    const remaining = Math.abs(segment.to.x - from.x);
    // stop() keeps the interrupted waypoint, so the lap resumes instead of being cut short.
    stop();
    const glide = Math.min(remaining, speed * BRAKE_MS / 2000);
    if (turningInPlace || glide < 1) return;
    const end = { x: from.x + direction * glide, y: from.y };
    segment = { from, to: end, glide: true };
    animation = actor.animate(
      [{ transform: transform(from) }, { transform: transform(end) }],
      { duration: BRAKE_MS, easing: EASE_OUT, fill: "forwards" },
    );
    animation.onfinish = finish(end, () => move());
  }

  function move() {
    if (animation || !walking || !visible || reduced || disposed || !area || speed <= 0) return;
    if (!route.length) route = area.route(position);
    const destination = route.shift();
    if (!destination || Math.abs(destination.x - position.x) < 1) return;
    const distance = Math.abs(destination.x - position.x);
    const direction = Math.sign(destination.x - position.x);
    const nextHeading = direction * ROAMING_PROFILE;
    const turn = Math.abs(headingDelta(heading, nextHeading));
    heading = nextHeading;
    onHeading(heading);
    // Accelerate, cruise, decelerate: the ramps cover half their time at speed.
    let rampIn = RAMP_IN;
    let rampOut = RAMP_OUT;
    const rampDistance = speed * (rampIn + rampOut) / 2;
    if (rampDistance > distance) {
      const shrink = distance / rampDistance;
      rampIn *= shrink;
      rampOut *= shrink;
    }
    const inDistance = speed * rampIn / 2;
    const outDistance = speed * rampOut / 2;
    const cruise = Math.max(0, distance - inDistance - outDistance) / speed;
    const total = rampIn + cruise + rampOut;
    const a = { x: position.x + direction * inDistance, y: position.y };
    const b = { x: destination.x - direction * outDistance, y: position.y };
    started = true;
    segment = { from: { ...position }, to: destination };
    animation = actor.animate(
      [
        { transform: transform(position), offset: 0, easing: EASE_IN },
        { transform: transform(a), offset: rampIn / total, easing: "linear" },
        { transform: transform(b), offset: (rampIn + cruise) / total, easing: EASE_OUT },
        { transform: transform(destination), offset: 1 },
      ],
      {
        duration: total * 1000,
        // Turn around on the spot (the model steps while it turns) before setting off.
        delay: turn > 20 ? 250 + turn * 6 : 0,
        fill: "forwards",
      },
    );
    // Stop at every waypoint; the behaviour decides when to set off again.
    animation.onfinish = finish(destination, () => onArrive(!route.length));
  }

  function resize() {
    stop();
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    // Appear in the middle of the section, on the lowest free ground line.
    const [startX, startY] = config.start ?? [0.5, 0.94];
    const preferred = position.x && started ? position : { x: rect.width * startX, y: rect.height * startY };
    const previous = { ...position };
    const obstacles: RoamingRect[] = [];
    for (const element of host.closest("section")?.querySelectorAll("[data-dinosaur-obstacle]") ?? []) {
      // "box" blocks a whole card; otherwise only the rendered lines, so ragged text leaves room.
      const rects = element.getAttribute("data-dinosaur-obstacle") === "box"
        ? [element.getBoundingClientRect()]
        : (() => { const range = document.createRange(); range.selectNodeContents(element); return range.getClientRects(); })();
      for (const item of rects) {
        if (item.width && item.height) obstacles.push({ x: item.left - rect.left, y: item.top - rect.top, width: item.width, height: item.height });
      }
    }
    let scale = Math.min(1, rect.width * (config.widthRatio ?? 0.45) / config.width, rect.height * (config.heightRatio ?? 0.4) / config.height);
    let placed: RoamingPoint | null = null;
    for (let attempt = 0; attempt < 5 && !placed; attempt++) {
      width = config.width * scale;
      height = config.height * scale;
      // The camera keeps every pose inside 90% of the canvas, including turns.
      area = createRoamingArea({ width: rect.width, height: rect.height, bodyWidth: width * 0.9, bodyHeight: height * 0.9, padding: config.padding, obstacles, groundPreference: config.groundPreference });
      placed = area.place(preferred);
      // Fitting one pose is not enough: leave room for an actual walking lap.
      if (placed && area.travelSpan(placed) < 48) placed = null;
      if (!placed) scale *= 0.8;
    }
    actor.style.width = `${width}px`;
    actor.style.height = `${height}px`;
    actor.style.visibility = placed ? "visible" : "hidden";
    position = placed ?? preferred;
    actor.style.transform = transform(position);
    // A new layout invalidates the lap; a no-op resize notification must not.
    const moved = Math.abs(position.x - previous.x) > 1 || Math.abs(position.y - previous.y) > 1;
    if (moved || rect.width !== stageSize.width || rect.height !== stageSize.height) route = [];
    stageSize = { width: rect.width, height: rect.height };
    move();
  }

  resize();
  return {
    actor,
    resize,
    /** Re-measures obstacles that moved without resizing, before the first walk only. */
    refresh() { if (!started) resize(); },
    /** Ground speed matching the walk cycle, in pixels per second. */
    setSpeed(value: number) { speed = value; move(); },
    setWalking(value: boolean) { walking = value; if (value) move(); else brake(); },
    setVisible(value: boolean) { visible = value; if (value) move(); else stop(); },
    setReducedMotion(value: boolean) { reduced = value; if (value) stop(); else move(); },
    dispose() { disposed = true; stop(); },
  };
}

export type DinosaurRoamingStage = ReturnType<typeof createDinosaurRoamingStage>;
