import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// GRE-677 L12. A field, an outlined button and a toggle's track are controls: their edge is what
// says "this is a thing you can use", so it needs 3:1 against what it sits on (WCAG 1.4.11). The
// hairline (--ds-border) was 1.4:1 on white and is kept for dividers, which are not controls.

const root = join(__dirname, "..");
const read = (p: string) => readFileSync(join(root, p), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

const lin = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const hex = (css: string, name: string): string => {
  const m = css.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6});`));
  if (!m) throw new Error(`${name} is not a hex in this file`);
  return m[1]!;
};

const primitives = read("tokens/primitives.css");
const dark = read("themes/dark.css");

describe("a control's edge", () => {
  it("is 3:1 on the light surfaces", () => {
    const line = hex(primitives, "--ds-control-line");
    for (const bg of [hex(primitives, "--ds-white"), hex(primitives, "--ds-paper")])
      expect(ratio(line, bg), `${line} on ${bg}`).toBeGreaterThanOrEqual(3);
  });

  it("is 3:1 on the dark surfaces", () => {
    const line = hex(primitives, "--ds-ink-control-line");
    for (const bg of [hex(primitives, "--ds-ink"), hex(primitives, "--ds-ink-raised"), hex(dark, "--ds-surface-raised")])
      expect(ratio(line, bg), `${line} on ${bg}`).toBeGreaterThanOrEqual(3);
  });

  it("is the token each theme gives --ds-border-control", () => {
    expect(read("tokens/semantic.css")).toMatch(/--ds-border-control:\s*var\(--ds-control-line\);/);
    expect(dark).toMatch(/--ds-border-control:\s*var\(--ds-ink-control-line\);/);
  });

  it("draws fields, outlined buttons and the toggle track, and nothing else changes", () => {
    const form = read("components/form.css");
    const button = read("components/button.css");
    expect(form).toMatch(/\.ds-input, \.ds-textarea, \.ds-select \{[^}]*border: 1px solid var\(--ds-border-control\)/);
    expect(form).toMatch(/\.ds-toggle span \{[^}]*background: var\(--ds-border-control\)/);
    expect(button).toMatch(/\.ds-btn--secondary \{[^}]*border-color: var\(--ds-border-control\)/);
    // Dividers stay hairlines.
    expect(read("components/card.css")).toMatch(/border: 1px solid var\(--ds-border\);/);
  });
});
