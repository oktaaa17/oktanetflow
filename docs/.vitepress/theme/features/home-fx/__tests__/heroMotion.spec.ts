import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  REDUCED_MOTION_SCALE,
  resolveMotionScale,
} from "../utils/topologyGraph";

const STYLE_CSS = fs.readFileSync(
  path.resolve(import.meta.dirname, "../../../style.css"),
  "utf8"
);

function extractKeyframes(name: string): string {
  const start = STYLE_CSS.indexOf(`@keyframes ${name}`);
  expect(start, `@keyframes ${name} missing`).toBeGreaterThan(-1);
  let depth = 0;
  for (let i = STYLE_CSS.indexOf("{", start); i < STYLE_CSS.length; i += 1) {
    if (STYLE_CSS[i] === "{") depth += 1;
    if (STYLE_CSS[i] === "}") depth -= 1;
    if (depth === 0) return STYLE_CSS.slice(start, i + 1);
  }
  return STYLE_CSS.slice(start);
}

describe("hero motion", () => {
  it("float keyframes never override VitePress transform centering", () => {
    // VitePress centers .image-src via transform: translate(-50%, -50%).
    for (const name of ["okt-float-gentle", "okt-fade-slide-up"]) {
      const block = extractKeyframes(name);
      expect(block).not.toMatch(/\btransform\s*:/);
      expect(block).toMatch(/\btranslate\s*:/);
    }
  });

  it("hero illustration float is not gated behind no-preference only", () => {
    const gated = STYLE_CSS.indexOf("@media (prefers-reduced-motion: no-preference)");
    const rule = STYLE_CSS.indexOf(".VPHome .VPHero .image-src {");
    expect(rule).toBeGreaterThan(-1);
    expect(rule).toBeLessThan(gated);
  });

  it("canvas keeps moving under reduced motion, just slower", () => {
    expect(resolveMotionScale(false)).toBe(1);
    expect(resolveMotionScale(true)).toBe(REDUCED_MOTION_SCALE);
    expect(REDUCED_MOTION_SCALE).toBeGreaterThan(0);
    expect(REDUCED_MOTION_SCALE).toBeLessThan(1);
  });
});
