import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { breakpoints } from "../behaviors/index";

// GRE-736, v0.14.0. Values that Burnside and Farnsworth hard-coded, named in the kit. Each token
// equals what the consumers wrote, so adopting one changes nothing on screen. Read from the built
// files with comments stripped, one declaration block at a time, so a comment that mentions a token,
// or the same name in another block (the dark theme, a brand's dark override), cannot satisfy a check.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const read = (p: string) => strip(readFileSync(join(root, p), "utf8"));

// The declarations of the first block whose selector list is exactly `selector`.
function block(css: string, selector: string): Record<string, string> {
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (m[1].trim().replace(/\s+/g, " ") !== selector) continue;
    const out: Record<string, string> = {};
    for (const d of m[2].split(";")) {
      const k = d.indexOf(":");
      if (k > 0) out[d.slice(0, k).trim()] = d.slice(k + 1).trim().replace(/\s+/g, " ");
    }
    return out;
  }
  throw new Error(`no block for ${selector}`);
}

// dist/tokens.css is primitives then semantics, two :root blocks; later wins, as in a browser.
function rootTokens(): Record<string, string> {
  const css = read("dist/tokens.css");
  const out: Record<string, string> = {};
  for (const m of css.matchAll(/:root\s*\{([^{}]*)\}/g)) Object.assign(out, block(`:root{${m[1]}}`, ":root"));
  return out;
}
const tokens = rootTokens();
const burnside = block(read("dist/themes/burnside.css"), ':root, [data-theme-brand="burnside"]');
const farnsworth = block(read("dist/themes/farnsworth.css"), '[data-theme-brand="farnsworth"]');

describe("v0.14.0 tokens", () => {
  it.each([
    ["--ds-space-9", "56px"],
    ["--ds-space-12", "80px"],
    ["--ds-tap-min", "44px"],
    ["--ds-control-h", "calc(1lh + 2 * var(--ds-control-pad-y) + 2px)"],
    ["--ds-control-pad-y", "9px"],
    ["--ds-text-title", "1.5rem"],
    ["--ds-text-section", "3rem"],
    ["--ds-text-section-sm", "2.25rem"],
    ["--ds-text-lede-sm", "1.0625rem"],
    ["--ds-text-hero", "clamp(2.25rem, 5.5vw, 4rem)"],
    ["--ds-measure-intro", "40rem"],
    ["--ds-measure-lede", "52ch"],
    ["--ds-measure-prose", "68ch"],
    ["--ds-measure-column", "480px"],
    ["--ds-section-pad", "5rem"],
    ["--ds-section-pad-sm", "3.5rem"],
    ["--ds-section-head-gap", "3.5rem"],
  ])("%s is %s", (name, value) => {
    expect(tokens[name]).toBe(value);
  });

  it("sets the app sidebar's mark height in the Burnside theme", () => {
    expect(burnside["--ds-brand-side-h"]).toBe("22px");
  });
});

// The faces both brands drew in before the move. A brand that drops one, or the base taking one
// back, would change every page that brand draws.
const FACES = {
  "--ds-font-display": "'Canela', Georgia, serif",
  "--ds-font-serif-text": "'Canela Text', Georgia, serif",
  "--ds-font-sans": "'GT America', system-ui, sans-serif",
  "--ds-font-mono": "'GT America Mono', ui-monospace, monospace",
  "--ds-font-compressed": "'GT America Compressed', 'GT America', sans-serif",
};

describe("typefaces belong to the theme", () => {
  it.each(Object.entries(FACES))("both brands set %s to the same stack as before", (name, value) => {
    expect(burnside[name]).toBe(value);
    expect(farnsworth[name]).toBe(value);
  });

  it.each(Object.keys(FACES))("the base falls back to a system stack for %s, naming no brand face", (name) => {
    const v = tokens[name];
    expect(v, `${name} needs a fallback in the base`).toBeDefined();
    expect(v).not.toMatch(/'/);
    expect(v).toMatch(/(serif|sans-serif|monospace)$/);
  });
});

describe("the kit reads its own tokens", () => {
  const ui = read("dist/ui.css");
  it.each([
    [".ds-sidenav__item", "font-size", "var(--ds-text-sm)"],
    [".ds-pagehead__title", "font-size", "var(--ds-text-title)"],
    ["dialog.ds-modal", "max-width", "var(--ds-measure-column)"],
    [".ds-prose", "max-width", "var(--ds-measure-prose)"],
  ])("%s %s is %s", (selector, prop, value) => {
    expect(block(ui, selector)[prop]).toBe(value);
  });
  it("draws no 44px tap target from a raw value", () => {
    expect(ui).not.toMatch(/min-(?:height|block-size):\s*44px/);
    expect(ui.match(/min-(?:height|block-size):\s*var\(--ds-tap-min\)/g)?.length).toBe(4);
  });
});

describe("breakpoints", () => {
  it("export the widths the CSS breaks at", () => {
    expect(breakpoints).toEqual({ narrow: 460, compact: 600, phone: 720, wide: 1000 });
    const ui = read("dist/ui.css");
    expect(ui).toContain("@media (max-width: 460px)");
    expect(ui).toContain("@media (max-width: 720px)");
    expect(ui).toContain("@media (max-width: 600px)");
  });

  // GRE-739, v0.17.1. The field row broke at a 600px of its own, a width no script could ask for.
  it("are the only widths any query in ui.css breaks at", () => {
    const ui = read("dist/ui.css");
    const allowed = new Set([`max-width: ${breakpoints.narrow}px`, `max-width: ${breakpoints.compact}px`, `max-width: ${breakpoints.phone}px`, `min-width: ${breakpoints.phone + 1}px`, `max-width: ${breakpoints.wide - 1}px`]);
    const widths = [...ui.matchAll(/@media[^{]*/g)].flatMap((m) => [...m[0].matchAll(/\((m(?:in|ax)-width)\s*:\s*([^)]*)\)/g)].map((w) => `${w[1]}: ${w[2]!.trim()}`));
    expect(widths.length).toBeGreaterThan(10);
    expect(widths.filter((w) => !allowed.has(w))).toEqual([]);
  });

  // GRE-740, v0.17.1. A container query is not a breakpoint: it reads a component's own width, which
  // no script can ask matchMedia for, so it has no place in `breakpoints`. Each is named here
  // instead, by its container and width, so a new one fails until it is added on purpose; and each
  // queries a named container that a rule in ui.css declares, never the nearest anonymous one.
  it("names every container query: its container is declared, and its width is listed here", () => {
    const ui = read("dist/ui.css");
    const queries = [...ui.matchAll(/@container\s+([^{]*?)\s*\{/g)].map((m) => m[1]!.replace(/\s+/g, " "));
    expect(queries).toEqual(["ds-fieldrow (max-width: 33rem)"]);
    for (const q of queries) {
      const name = q.split(" ")[0]!;
      expect(ui, `no rule declares the ${name} container`).toMatch(new RegExp(`container\\s*:\\s*${name}\\s*/\\s*inline-size`));
    }
  });
});
