/** Motion tokens: one place for durations and eases (mirrors the CSS custom properties). */
export const ease = {
  out: "power3.out",
  outStrong: "power4.out",
  inOut: "power4.inOut",
  expo: "expo.out",
  expoInOut: "expo.inOut",
  sine: "sine.inOut",
  overshoot: "back.out(1.15)",
  none: "none"
} as const;

export const dur = {
  micro: 0.18,
  button: 0.28,
  text: 0.7,
  title: 1.0,
  transition: 1.3,
  cinematic: 2.0
} as const;

export type Quality = "high" | "medium" | "low" | "static";

/** Pick a starting quality from what the device tells us; the user can override it. */
export function detectQuality(): Quality {
  if (typeof window === "undefined") return "medium";
  const saved = (() => { try { return localStorage.getItem("eh-quality") as Quality | null; } catch { return null; } })();
  if (saved) return saved;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "static";
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return "static";
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
  if (!gl) return "static";
  const cores = navigator.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || 4;
  const small = Math.min(innerWidth, innerHeight) < 500;
  if (cores >= 8 && mem >= 8 && !small) return "high";
  if (cores <= 4 || mem <= 3) return "low";
  return small ? "low" : "medium";
}
