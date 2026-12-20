const MOTION_EVENT = "portfolio:motion-change";
const STORAGE_KEY = "portfolio-motion-paused";

export function isMotionPaused() {
  return document.body.dataset.motion === "paused";
}

export function subscribeMotion(listener: () => void) {
  window.addEventListener(MOTION_EVENT, listener);
  return () => window.removeEventListener(MOTION_EVENT, listener);
}

export function setMotionPaused(paused: boolean) {
  if (paused) document.body.dataset.motion = "paused";
  else delete document.body.dataset.motion;
  try { localStorage.setItem(STORAGE_KEY, String(paused)); } catch { /* Storage can be unavailable in private contexts. */ }
  window.dispatchEvent(new Event(MOTION_EVENT));
}

export function restoreMotionPreference() {
  try { if (localStorage.getItem(STORAGE_KEY) === "true") setMotionPaused(true); } catch { /* The default remains animated. */ }
}

export function isSystemMotionReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function subscribeSystemMotion(listener: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
