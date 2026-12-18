import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { rules } from "./css-rules";

// GRE-736, v0.17.0. Dashboard patterns that Burnside's admin and Hosted each wrote for themselves,
// with the values they drew. Asserted against the built CSS with comments stripped, by exact selector
// and query, and each rule's whole declaration set, so a declaration added or dropped fails too.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const ui = strip(readFileSync(join(root, "dist/ui.css"), "utf8"));
const all = rules(ui);
// GRE-739, v0.17.1: the field row stacks at the kit's compact breakpoint, 600px.
const COMPACT = "(max-width: 600px)";
const ROW_NARROW = "@container ds-fieldrow (max-width: 33rem)";

function at(selector: string, media = ""): Record<string, string> {
  const hits = all.filter((r) => r.selector === selector && r.media === media);
  expect(hits.length, `no rule "${selector}" in "${media || "no query"}"`).toBe(1);
  return hits[0]!.decls;
}
// Index of the first and last rule whose selector list names this exact selector.
const first = (selector: string) => all.findIndex((r) => r.selector.split(",").map((s) => s.trim()).includes(selector));
const last = (selector: string) => {
  let i = -1;
  all.forEach((r, k) => { if (r.selector.split(",").map((s) => s.trim()).includes(selector)) i = k; });
  return i;
};

describe("v0.17.0 sign-in shell", () => {
  it("is three rows a screen tall, padded space-4", () => {
    expect(at(".ds-auth")).toEqual({ "min-height": "100dvh", display: "grid", "grid-template-rows": "auto 1fr auto", padding: "var(--ds-space-4)" });
  });

  it("centres a column at the column measure, space-6 above and below", () => {
    expect(at(".ds-auth__box")).toEqual({
      width: "100%", "max-width": "var(--ds-measure-column)", "margin-inline": "auto", "align-self": "center", "padding-block": "var(--ds-space-6)",
    });
  });

  it("keeps the title group tight and the card space-5 off", () => {
    expect(at(".ds-auth__box > .ds-h1")).toEqual({ "margin-bottom": "var(--ds-space-5)", "text-align": "center" });
    expect(at(".ds-auth__box > .ds-h1:has(+ .ds-lede)")).toEqual({ "margin-bottom": "var(--ds-space-3)" });
    expect(at(".ds-auth__box > .ds-lede + .ds-card")).toEqual({ "margin-top": "var(--ds-space-5)" });
  });

  it("sets the intro at body size, centred, two classes so it beats the 20px .ds-lede", () => {
    expect(at(".ds-auth .ds-lede")).toEqual({ "font-size": "var(--ds-text-base)", "text-align": "center" });
  });

  it("sizes the mark by the nav brand height", () => {
    expect(at(".ds-auth__mark")).toEqual({ display: "block", height: "var(--ds-brand-nav-h, 26px)", width: "auto" });
  });

  it("centres a lone action and the footer links", () => {
    expect(at(".ds-auth__action")).toEqual({ "text-align": "center" });
    expect(at(".ds-auth__links")).toEqual({
      display: "flex", "flex-wrap": "wrap", "justify-content": "center", gap: "var(--ds-space-3)", "list-style": "none",
      padding: "var(--ds-space-4) 0", "font-size": "var(--ds-text-sm)",
    });
  });
});

describe("v0.17.0 sidebar brand", () => {
  it("strips a button's chrome and insets it by the side-nav items' padding", () => {
    expect(at(".ds-app__brand")).toEqual({
      display: "inline-flex", "align-items": "center", "align-self": "flex-start", background: "transparent", border: "0",
      padding: "0 var(--ds-space-3)", color: "inherit", font: "inherit", cursor: "pointer",
    });
  });

  it("sizes the mark by the theme's sidebar brand height, and centres it in the phone bar", () => {
    expect(at(".ds-app__brand img")).toEqual({ display: "block", height: "var(--ds-brand-side-h)", width: "auto" });
    expect(at(".ds-app__bar .ds-app__brand")).toEqual({ "align-self": "center" });
  });
});

describe("v0.17.0 list rows", () => {
  it("makes a --link row the hit area, tinted on hover", () => {
    expect(at(".ds-list__row--link")).toEqual({ position: "relative" });
    expect(at(".ds-list__row--link:hover")).toEqual({ background: "var(--ds-hover)" });
  });

  it("stretches the row's link over a --link row only", () => {
    expect(at(".ds-list__row--link .ds-list__link::after")).toEqual({ content: '""', position: "absolute", inset: "0" });
    // Unscoped, the ::after would cover the nearest positioned ancestor of a plain row instead.
    expect(all.filter((r) => /(^|[\s,])\.ds-list__link::after/.test(r.selector) && !r.selector.includes(".ds-list__row--link "))).toEqual([]);
  });

  it("draws the row's link as bold text, at two classes so .ds-link's button reset (later, one class) cannot undo it", () => {
    expect(at(".ds-list__row .ds-list__link")).toEqual({
      background: "transparent", border: "0", padding: "0", font: "inherit", "font-weight": "700", "text-align": "start", cursor: "pointer",
    });
    expect(last(".ds-link:where(button)"), "control: .ds-link's button reset not found").toBeGreaterThan(-1);
  });

  it("gives a row's extra line the whole width, and none when it is empty", () => {
    expect(at(".ds-list__extra")).toEqual({ "flex-basis": "100%" });
    expect(at(".ds-list__extra:empty")).toEqual({ display: "none" });
  });
});

describe("v0.17.0 breadcrumb", () => {
  it("is a wrapping row of small text with a muted slash between items", () => {
    expect(at(".ds-crumbs")).toEqual({ display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-2)", "list-style": "none", padding: "0", "font-size": "var(--ds-text-sm)" });
    expect(at(".ds-crumbs li + li::before")).toEqual({ content: '"/"', "margin-inline-end": "var(--ds-space-2)", color: "var(--ds-text-muted)" });
  });
});

describe("v0.17.0 save bar", () => {
  it("sticks to the window's bottom on the page colour, a hairline above, actions at the end", () => {
    expect(at(".ds-savebar")).toEqual({
      display: "flex", "flex-wrap": "wrap", "justify-content": "flex-end", "align-items": "center", gap: "var(--ds-space-3)",
      position: "sticky", bottom: "0", "z-index": "5", "padding-block": "var(--ds-space-3)", background: "var(--ds-bg)", "border-top": "1px solid var(--ds-border)",
    });
    expect(at('.ds-savebar > [role="status"]')).toEqual({ flex: "1 1 16rem" });
  });

  it("pads the page's scroll end by 5rem while a save bar is on it", () => {
    expect(at("html:has(.ds-savebar)")).toEqual({ "scroll-padding-bottom": "5rem" });
  });
});

describe("v0.17.0 floating message", () => {
  it("floats at the top of the window, centred at the column measure, over the page", () => {
    expect(at(".ds-message--float")).toEqual({
      position: "fixed", "inset-block-start": "var(--ds-space-4)", "inset-inline": "var(--ds-space-4)", "max-width": "var(--ds-measure-column)", "margin-inline": "auto", "z-index": "10",
    });
  });

  it("leaves room for the close and casts the pop shadow, after .ds-message so it wins", () => {
    expect(at(".ds-message--float .ds-message")).toEqual({ "padding-inline-end": "var(--ds-space-8)", "box-shadow": "var(--ds-shadow-pop)" });
    expect(last(".ds-message--float .ds-message")).toBeGreaterThan(last(".ds-message"));
  });

  it("puts a tap-sized close in the message's top-right corner", () => {
    expect(at(".ds-message__close")).toEqual({
      position: "absolute", "inset-block-start": "0", "inset-inline-end": "0", "inline-size": "var(--ds-tap-min)", "block-size": "var(--ds-tap-min)",
      display: "grid", "place-items": "center", border: "0", background: "none", color: "var(--ds-text)", "font-size": "1.25rem", "line-height": "1",
      cursor: "pointer", "border-radius": "var(--ds-radius-md)",
    });
    expect(at(".ds-message__close:hover")).toEqual({ background: "var(--ds-hover)" });
  });
});

describe("v0.17.0 inline field", () => {
  it("is a wrapping row, after .ds-field so it replaces the field's grid", () => {
    expect(at(".ds-field--inline")).toEqual({ display: "flex", "flex-wrap": "wrap", gap: "var(--ds-space-2)", "align-items": "center" });
    expect(first(".ds-field--inline")).toBeGreaterThan(last(".ds-field"));
  });

  it("gives the input the slack and a hint the whole line under it", () => {
    expect(at(".ds-field--inline > .ds-input")).toEqual({ flex: "1", "min-width": "0" });
    expect(at(".ds-field--inline > .ds-help")).toEqual({ flex: "1 0 100%" });
  });
});

describe("v0.17.0 field row", () => {
  it("is three tracks: a field sized to its content, one taking the slack, and the action", () => {
    expect(at(".ds-fieldrow")).toEqual({
      container: "ds-fieldrow / inline-size", display: "grid", "grid-template-columns": "minmax(0, max-content) minmax(12rem, 1fr) auto", "column-gap": "var(--ds-space-3)", "row-gap": "var(--ds-space-2)", "align-items": "start",
    });
  });

  it("spans each field over the row's three lines as a subgrid, the action level with the controls", () => {
    expect(at(".ds-fieldrow > .ds-field")).toEqual({ "grid-row": "span 3", display: "grid", "grid-template-rows": "subgrid" });
    expect(at(".ds-fieldrow > .ds-btn")).toEqual({ "grid-row": "2", "grid-column": "3" });
    expect(at(".ds-fieldrow .ds-select")).toEqual({ "inline-size": "100%", "min-inline-size": "0" });
  });

  it("is one column in source order under 600px, the compact breakpoint", () => {
    expect(at(".ds-fieldrow", COMPACT)).toEqual({ "grid-template-columns": "minmax(0, 1fr)" });
    expect(at(".ds-fieldrow > .ds-field", COMPACT)).toEqual({ "grid-row": "auto", "grid-template-rows": "none" });
    expect(at(".ds-fieldrow > .ds-btn", COMPACT)).toEqual({ "grid-row": "auto", "grid-column": "auto", "justify-self": "start" });
  });

  // GRE-740. Just above 720px the sidebar is back and the row had about 360px: the select shrank to
  // 66px and showed no text. The row is its own container and stacks when IT is under 33rem.
  it("is its own named inline-size container", () => {
    expect(at(".ds-fieldrow").container).toBe("ds-fieldrow / inline-size");
  });

  it("stacks every item across all its columns when the row itself is under 33rem", () => {
    expect(at(".ds-fieldrow > .ds-field", ROW_NARROW)).toEqual({ "grid-column": "1 / -1", "grid-row": "auto", "grid-template-rows": "none" });
    expect(at(".ds-fieldrow > .ds-btn", ROW_NARROW)).toEqual({ "grid-column": "1 / -1", "grid-row": "auto", "justify-self": "start" });
  });
});

describe("v0.17.0 colour input", () => {
  it("draws the swatch as a control as tall as a field", () => {
    expect(at(".ds-color")).toEqual({
      "inline-size": "2.5rem", "block-size": "var(--ds-control-h)", padding: "0", border: "1px solid var(--ds-border-control)",
      "border-radius": "var(--ds-radius-md)", background: "none", overflow: "hidden", cursor: "pointer",
    });
  });

  it("lets the swatch fill the box in WebKit and Firefox", () => {
    expect(at(".ds-color::-webkit-color-swatch-wrapper")).toEqual({ padding: "0" });
    expect(at(".ds-color::-webkit-color-swatch")).toEqual({ border: "0", "border-radius": "0" });
    expect(at(".ds-color::-moz-color-swatch")).toEqual({ border: "0", "border-radius": "0" });
  });

  it("fades a disabled swatch so it reads as locked", () => {
    expect(at(".ds-color:disabled")).toEqual({ opacity: ".4", cursor: "not-allowed" });
  });
});

describe("v0.17.0 choice tiles", () => {
  it("lays tiles out as equal columns of at least 9rem", () => {
    expect(at(".ds-choices")).toEqual({ display: "grid", "grid-template-columns": "repeat(auto-fit, minmax(9rem, 1fr))", gap: "var(--ds-space-3)" });
  });

  it("draws a tile with a control's edge, tinted on hover, edged in the accent when chosen", () => {
    expect(at(".ds-choice")).toEqual({
      display: "flex", "align-items": "center", gap: "var(--ds-space-3)", padding: "var(--ds-space-3) var(--ds-space-4)", border: "1px solid var(--ds-border-control)",
      "border-radius": "var(--ds-radius-md)", background: "var(--ds-surface)", cursor: "pointer",
      transition: "border-color var(--ds-dur) var(--ds-ease), background var(--ds-dur) var(--ds-ease)",
    });
    expect(at(".ds-choice:hover")).toEqual({ background: "var(--ds-hover)" });
    expect(at(".ds-choice:has(input:checked)")).toEqual({ "border-color": "var(--ds-accent)", "box-shadow": "inset 0 0 0 1px var(--ds-accent)" });
  });

  it("sets the name at 500 and the radio at the tile's end", () => {
    expect(at(".ds-choice__name")).toEqual({ "font-weight": "500" });
    expect(at(".ds-choice input")).toEqual({ margin: "0 0 0 auto", "accent-color": "var(--ds-accent)", width: "1.1em", height: "1.1em" });
  });
});

describe("v0.17.0 spacing comes from tokens", () => {
  // Spacing and structure belong to the kit, in its tokens; a raw pixel length here is a value no theme
  // can move. 1px hairlines are the one exception.
  const NEW = /^(html:has\(\.ds-savebar\)|\.ds-(auth|app__brand|app__bar \.ds-app__brand|list__row--link|list__row \.ds-list__link|list__extra|crumbs|savebar|message--float|message__close|field--inline|fieldrow|color|choices?)\b)/;
  it("writes no pixel length other than a 1px edge", () => {
    const mine = all.filter((r) => NEW.test(r.selector));
    expect(mine.length, "control: the new rules were not found").toBeGreaterThan(30);
    const px = mine.flatMap((r) => Object.entries(r.decls).filter(([, v]) => /(?<![\w-])(?!1px)\d*\.?\d+px/.test(v.replace(/var\([^)]*\)/g, ""))).map(([k, v]) => `${r.selector} { ${k}: ${v} }`));
    expect(px).toEqual([]);
  });
});
