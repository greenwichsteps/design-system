import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { rules } from "./css-rules";

// GRE-736, v0.15.0. Layout primitives that Burnside's three surfaces each wrote for themselves.
// Asserted against the built CSS with comments stripped, by exact selector and the query it sits in.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const ui = strip(readFileSync(join(root, "dist/ui.css"), "utf8"));
const all = rules(ui);

function at(selector: string, media = ""): Record<string, string> {
  const hits = all.filter((r) => r.selector === selector && r.media === media);
  expect(hits.length, `no rule "${selector}" in "${media || "no query"}"`).toBeGreaterThan(0);
  return Object.assign({}, ...hits.map((r) => r.decls));
}
// Index of the first rule whose selector list names this exact selector.
const pos = (selector: string) => all.findIndex((r) => r.selector.split(",").map((s) => s.trim()).includes(selector));
// A primitive that sets a margin would beat .ds-stack's gap whenever it sorts later, so none may.
const setsMargin = (selector: string) =>
  all.filter((r) => r.selector === selector).some((r) => Object.keys(r.decls).some((k) => k.startsWith("margin")));
const NARROW = "(max-width: 460px)";

describe("v0.15.0 layout primitives", () => {
  it("lays a cluster out as a wrapping, start-aligned, centred row with a space-3 gap", () => {
    expect(at(".ds-cluster")).toEqual({
      display: "flex", "flex-wrap": "wrap", "align-items": "center", "justify-content": "flex-start", gap: "var(--ds-space-3)",
    });
    expect(setsMargin(".ds-cluster"), "a cluster in a stack keeps the stack's gap").toBe(false);
  });

  it("gives a cluster its tight, between and fill variants", () => {
    expect(at(".ds-cluster--tight").gap).toBe("var(--ds-space-2) var(--ds-space-3)");
    expect(at(".ds-cluster--between")["justify-content"]).toBe("space-between");
    expect(at(".ds-cluster--fill > *").flex).toBe("1 1 0");
    expect(at(".ds-cluster--fill > *", NARROW)["flex-basis"]).toBe("100%");
    // Variants come after the base, so a variant's gap or justify-content wins at equal specificity.
    expect(pos(".ds-cluster--tight")).toBeGreaterThan(pos(".ds-cluster"));
    expect(pos(".ds-cluster--between")).toBeGreaterThan(pos(".ds-cluster"));
  });

  it("hides text from sight but not from a screen reader", () => {
    expect(at(".ds-sr-only")).toEqual({
      position: "absolute", width: "1px", height: "1px", margin: "-1px", padding: "0",
      overflow: "hidden", "clip-path": "inset(50%)", "white-space": "nowrap", border: "0",
    });
  });

  it("shows one image of a theme-pinned pair, chosen by data-theme", () => {
    const hit = all.find((r) => r.selector === ':root[data-theme="dark"] .ds-only-light, :root:not([data-theme="dark"]) .ds-only-dark');
    expect(hit?.decls.display).toBe("none");
    expect(hit?.media, "a theme toggle decides, not the OS setting").toBe("");
  });

  it("sets the sans headings at 700, the weight the sans ships, with no margin", () => {
    expect(at(".ds-h3")).toEqual({ "font-family": "var(--ds-font-sans)", "font-size": "1.17rem", "font-weight": "700" });
    expect(at(".ds-h4")).toEqual({ "font-family": "var(--ds-font-sans)", "font-size": "var(--ds-text-base)", "font-weight": "700" });
    expect(setsMargin(".ds-h3") || setsMargin(".ds-h4"), "a heading in a stack keeps the stack's gap").toBe(false);
  });

  it("numbers a list at the content edge with the wrapped lines hanging", () => {
    expect(at(".ds-numbered")).toEqual({ "list-style": "none", padding: "0", "counter-reset": "ds-numbered" });
    expect(setsMargin(".ds-numbered"), "a numbered list in a stack keeps the stack's gap").toBe(false);
    expect(at(".ds-numbered > li")).toEqual({
      "counter-increment": "ds-numbered", position: "relative", "padding-inline-start": "1.5em",
    });
    expect(at(".ds-numbered > li::before")).toEqual({
      content: 'counter(ds-numbered) "."', position: "absolute", "inset-inline-start": "0", "font-variant-numeric": "tabular-nums",
    });
  });

  it("draws a disclosure's summary as a row with a chevron that turns when open", () => {
    expect(at(".ds-disclosure > summary")).toMatchObject({ display: "flex", "align-items": "center", "list-style": "none", cursor: "pointer" });
    expect(at(".ds-disclosure > summary::-webkit-details-marker").display).toBe("none");
    expect(at(".ds-disclosure > summary::after")).toMatchObject({ "margin-inline-start": "auto", transform: "rotate(45deg)" });
    expect(at(".ds-disclosure[open] > summary::after").transform).toBe("rotate(225deg)");
    expect(at(".ds-disclosure[open] > summary")["margin-bottom"]).toBe("var(--ds-space-4)");
  });

  it("weights a disclosure title 700 and drops a card title's margin, sorting after the card", () => {
    expect(at(".ds-disclosure__title")).toEqual({ "font-weight": "700", margin: "0" });
    expect(at(".ds-card__title")["font-weight"], "control: the card title it overrides is lighter").toBe("500");
    expect(pos(".ds-disclosure__title")).toBeGreaterThan(pos(".ds-card__title"));
  });

  it("makes a block button as wide as its container", () => {
    expect(at(".ds-btn--block").width).toBe("100%");
  });
});
