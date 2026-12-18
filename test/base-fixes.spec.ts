import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { rules } from "./css-rules";

// GRE-736, v0.13.0. Base fixes that both Burnside apps carried as local overrides. Each is asserted
// against the built CSS with comments stripped, by exact selector and the media query it sits in,
// so a rule moved into the wrong query, or a comment naming the selector, cannot satisfy it.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const ui = strip(readFileSync(join(root, "dist/ui.css"), "utf8"));
const dark = strip(readFileSync(join(root, "dist/themes/dark.css"), "utf8"));

const all = rules(ui);
// The declarations every rule with exactly this selector, in exactly this query, sets.
function at(selector: string, media = ""): Record<string, string> {
  const hits = all.filter((r) => r.selector === selector && r.media === media);
  expect(hits.length, `no rule "${selector}" in "${media || "no query"}"`).toBeGreaterThan(0);
  return Object.assign({}, ...hits.map((r) => r.decls));
}
const PHONE = "(max-width: 720px)";
const NARROW = "(max-width: 460px)";

describe("v0.13.0 base fixes", () => {
  it("tells the browser which way its own controls draw, light by default and dark in the dark theme", () => {
    expect(at("html")["color-scheme"]).toBe("light");
    const d = rules(dark).find((r) => r.selector === '[data-theme="dark"]');
    expect(d?.decls["color-scheme"]).toBe("dark");
  });

  it("centres a modal dialog that the reset would push into the corner", () => {
    expect(at("dialog.ds-modal").margin).toBe("auto");
  });

  it("gives an empty live region in a stack no gap", () => {
    expect(at('.ds-stack > [role="status"]:empty')["margin-block-start"]).toBe("0");
  });

  it("keeps a checkbox its size when its label wraps", () => {
    expect(at(".ds-check input").flex).toBe("none");
  });

  it("makes a button as tall as a field: the same line box, padding total and border", () => {
    const btn = at(".ds-btn");
    expect(btn["line-height"]).toBe("1.5");
    // The optical shift moves 1px from the top to the bottom; the total is the field's 2 x --ds-control-pad-y.
    expect(btn.padding).toBe("calc(var(--ds-control-pad-y) - 1px) var(--ds-space-4) calc(var(--ds-control-pad-y) + 1px)");
    expect(btn.border).toBe("1px solid transparent");
    const field = at(".ds-input, .ds-textarea, .ds-select");
    expect(field.padding).toBe("var(--ds-control-pad-y) var(--ds-space-4)");
    expect(field.border).toMatch(/^1px solid /);
    expect(field["line-height"], "the field takes the body's line box, which the button copies").toBeUndefined();
    expect(at("body")["line-height"]).toBe("1.5");
  });

  it("leaves the small button its own, shorter line box", () => {
    expect(at(".ds-btn--sm")["line-height"]).toBe("1");
  });

  it("stops a disabled button claiming to be clickable", () => {
    expect(at('.ds-btn:disabled, .ds-btn[aria-disabled="true"]').cursor).toBe("default");
  });

  it("strips the button chrome from a link that is a button, at one class of specificity", () => {
    const d = at(".ds-link:where(button)");
    expect(d).toMatchObject({ background: "transparent", border: "0", padding: "0", font: "inherit", cursor: "pointer" });
    expect(d["font-size"], "a link button takes the size of the sentence it sits in").toBeUndefined();
  });

  it("lets the shell's main column shrink below its content", () => {
    expect(at(".ds-shell")["grid-template-columns"]).toBe("260px minmax(0, 1fr)");
    expect(at(".ds-shell__main")["min-width"]).toBe("0");
    expect(at(".ds-shell", PHONE)["grid-template-columns"]).toBe("minmax(0, 1fr)");
  });

  it("sizes a lede 16px anywhere in the app scope", () => {
    expect(at(".ds-pagehead .ds-lede, :is(.ds-app, .ds-app-scope, .ds-auth) .ds-lede")["font-size"]).toBe("var(--ds-text-base)");
  });

  it("starts the sidebar foot's notes and buttons at the nav text's edge", () => {
    expect(at(".ds-app__sidebar-foot .ds-note")["padding-inline"]).toBe("var(--ds-space-3)");
    expect(at(".ds-app__sidebar-foot .ds-btn")["margin-inline-start"]).toBe("var(--ds-space-3)");
  });

  it("gives small buttons, side-nav items and a lone link button 44px on a phone, in the app scope only", () => {
    expect(at(":where(.ds-app, .ds-app-scope, .ds-auth) :is(.ds-btn--sm, .ds-sidenav__item)", PHONE)["min-block-size"]).toBe("var(--ds-tap-min)");
    expect(at(":where(.ds-app, .ds-app-scope, .ds-auth) :is(div, li) > .ds-link:where(button):only-child", PHONE)["min-block-size"]).toBe("var(--ds-tap-min)");
    // A marketing nav fits its small buttons to the pixel at 320px: nothing outside the app scope
    // may set a minimum height on .ds-btn--sm.
    const leaks = all.filter((r) => /\.ds-btn--sm/.test(r.selector) && !/:where\(\.ds-app, \.ds-app-scope, \.ds-auth\)/.test(r.selector) && ("min-block-size" in r.decls || "min-height" in r.decls));
    expect(leaks.map((r) => `${r.media} ${r.selector}`)).toEqual([]);
  });

  it("under 460px puts Copy under the code and pads a settings list's rows less", () => {
    expect(at(".ds-code:has(> .ds-code__copy)", NARROW)["flex-direction"]).toBe("column");
    expect(at(".ds-settings .ds-list__row", NARROW)["padding-inline"]).toBe("var(--ds-space-3)");
  });
});

// GRE-738, GRE-739, v0.17.1. The browser's own [hidden] rule is in the user-agent origin, so any author
// rule that sets display beats it and a hidden element draws anyway (the sign-in's close button, a
// .ds-btn). The kit's base rule is !important, which a normal declaration cannot beat at any
// specificity or order; the only thing that can is another important display. jsdom cannot stand in
// for a browser here: it reports display:none for a hidden .ds-message__close with or without the
// base rule, so a computed-style check there could never fail.
describe("v0.17.1 hidden means hidden", () => {
  const HIDDEN = '[hidden]:not([hidden="until-found" i])';

  it("hides every element marked hidden, outside any query, with an important display:none", () => {
    expect(all.filter((r) => r.selector === HIDDEN).map((r) => [r.media, r.decls])).toEqual([["", { display: "none !important" }]]);
  });

  it("sets display !important nowhere else in ui.css, so no component's display can beat hidden", () => {
    // Read from the raw text, not the parsed rules: those skip any at-rule but @media, and an
    // important display inside @supports or @layer would beat hidden just the same.
    const important = [...ui.matchAll(/([^{};]*)\{[^{}]*?\bdisplay\s*:[^;{}]*!\s*important/gi)].map((m) => m[1]!.trim());
    expect(important).toEqual([HIDDEN]);
  });
});

// GRE-739, v0.17.1. The sign-in shell is an app screen: wherever the kit names the app scope, the
// shell is in it, so its corners, lede and phone tap targets are the dashboard's.
describe("v0.17.1 the sign-in shell is in the app scope", () => {
  it("names .ds-auth in every :where()/:is() list that names .ds-app-scope", () => {
    const lists = [...ui.matchAll(/:(?:where|is)\(([^()]*)\)/g)].map((m) => m[1]!.split(",").map((s) => s.trim())).filter((l) => l.includes(".ds-app-scope"));
    expect(lists.length, "the token scope, the lede, and the two phone tap rules").toBe(4);
    for (const l of lists) expect(l).toEqual([".ds-app", ".ds-app-scope", ".ds-auth"]);
  });
});
