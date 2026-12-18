import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { rules } from "./css-rules";

const root = join(__dirname, "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const all = () => rules(strip(read("components/section.css")));
const at = (selector: string, media = "") => {
  const hits = all().filter((r) => r.selector === selector && r.media === media);
  expect(hits.length, `no rule "${selector}" in "${media || "no query"}"`).toBeGreaterThan(0);
  return Object.assign({}, ...hits.map((r) => r.decls));
};
const PHONE = "(max-width: 720px)";

describe(".ds-section", () => {
  it("pads 5rem above and below, from the rem section tokens", () => {
    expect(at(".ds-section")["padding-block"]).toBe("var(--ds-section-pad)");
  });

  it("pads 3.5rem on a phone", () => {
    expect(at(".ds-section", PHONE)["padding-block"]).toBe("var(--ds-section-pad-sm)");
  });

  it("draws no rule between neighbouring sections", () => {
    // Since v0.16.0 sections are separated by space and bands, not a hairline.
    expect(all().some((r) => "border-top" in r.decls || "border" in r.decls)).toBe(false);
  });

  it("spaces a title that stands alone", () => {
    expect(at(".ds-section__title")["margin-bottom"]).toBe("var(--ds-space-5)");
  });

  it("is listed as promoted in the pattern ledger", () => {
    expect(read("PATTERNS.md")).toMatch(/promoted → `components\/section\.css`/);
  });
});
