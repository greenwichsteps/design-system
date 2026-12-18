import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { rules } from "./css-rules";

// GRE-736, v0.16.0. Marketing-page patterns that Burnside's website wrote for itself, with the
// values it drew. Asserted against the built CSS with comments stripped, by exact selector and query.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const ui = strip(readFileSync(join(root, "dist/ui.css"), "utf8"));
const all = rules(ui);
const PHONE = "(max-width: 720px)";

function at(selector: string, media = ""): Record<string, string> {
  const hits = all.filter((r) => r.selector === selector && r.media === media);
  expect(hits.length, `no rule "${selector}" in "${media || "no query"}"`).toBeGreaterThan(0);
  return Object.assign({}, ...hits.map((r) => r.decls));
}
// Index of the last rule whose selector list names this exact selector.
const last = (selector: string) => {
  let i = -1;
  all.forEach((r, k) => { if (r.selector.split(",").map((s) => s.trim()).includes(selector)) i = k; });
  return i;
};

describe("v0.16.0 section head", () => {
  it("centres the head and leaves the head gap under it", () => {
    expect(at(".ds-section__head")).toEqual({ "text-align": "center", "margin-bottom": "var(--ds-section-head-gap)" });
  });

  it("sets the title at the section size, scoped to the head so it beats .ds-h2", () => {
    expect(at(".ds-section__head .ds-section__title")).toEqual({
      "font-size": "var(--ds-text-section)", "line-height": "1.08", "letter-spacing": "-0.01em", margin: "0 0 1rem",
    });
    expect(at(".ds-section__head .ds-section__title:last-child")["margin-bottom"]).toBe("0");
    expect(at(".ds-section__head .ds-section__title", PHONE)["font-size"]).toBe("var(--ds-text-section-sm)");
  });

  it("caps and centres the intro, scoped to the head so it beats .ds-lede", () => {
    expect(at(".ds-section__head .ds-section__intro")).toEqual({
      "max-width": "var(--ds-measure-intro)", "margin-inline": "auto", "margin-top": "0",
    });
    expect(at(".ds-section__head .ds-section__intro", PHONE)["font-size"]).toBe("var(--ds-text-lede-sm)");
  });
});

describe("v0.16.0 bands", () => {
  it("paints sections in a banded container the page colour, and every even one the surface", () => {
    expect(at(".ds-bands > .ds-section").background).toBe("var(--ds-bg)");
    expect(at(".ds-bands > section:nth-of-type(even)").background).toBe("var(--ds-surface)");
  });

  it("gives a card on a surface band the page colour", () => {
    expect(at(".ds-bands > section:nth-of-type(even) .ds-card").background).toBe("var(--ds-bg)");
  });
});

describe("v0.16.0 hero", () => {
  it("steps a hero headline down with the viewport and balances it", () => {
    expect(at(".ds-hero .ds-display")).toEqual({ "font-size": "var(--ds-text-hero)", "text-wrap": "balance" });
  });

  it("caps the hero lede at the lede measure", () => {
    expect(at(".ds-hero__lede")["max-width"]).toBe("var(--ds-measure-lede)");
  });
});

describe("v0.16.0 FAQ", () => {
  it("caps the list at the intro measure, centred, with a rule under each item", () => {
    expect(at(".ds-faq")).toEqual({ "max-width": "var(--ds-measure-intro)", "margin-inline": "auto" });
    expect(at(".ds-faq details")["border-bottom"]).toBe("1px solid var(--ds-border)");
  });

  it("pads each question, at 500, with its marker inside", () => {
    expect(at(".ds-faq summary")).toEqual({
      cursor: "pointer", padding: "var(--ds-space-4) 0", "font-weight": "500", "list-style-position": "inside",
    });
  });

  it("mutes each answer and leaves space-4 under it", () => {
    expect(at(".ds-faq details p")).toEqual({ "padding-bottom": "var(--ds-space-4)", color: "var(--ds-text-muted)" });
  });
});

describe("v0.16.0 nav", () => {
  it("draws nav links without an underline, going to the text colour on hover", () => {
    expect(at(".ds-nav__link")["text-decoration"]).toBe("none");
    expect(at(".ds-nav__link:hover")).toEqual({ "text-decoration": "none", color: "var(--ds-text)" });
    // .ds-link underlines and sorts earlier (button.css), so at equal specificity the nav rule must come after it.
    expect(last(".ds-nav__link")).toBeGreaterThan(last(".ds-link"));
  });

  it("grows the hit area of nav links and the brand without moving the row", () => {
    const d = at(".ds-nav__link, .ds-nav__brand");
    expect(d["padding-block"]).toBe("0.7rem");
    expect(d["margin-block"]).toBe("-0.7rem");
  });

  it("pushes --end links to the right", () => {
    expect(at(".ds-nav__links--end")["margin-inline-start"]).toBe("auto");
  });

  it("keeps an --inline nav's links in the bar on a phone, with a space-3 gap", () => {
    expect(at(".ds-nav--inline", PHONE).gap).toBe("var(--ds-space-3)");
    expect(at(".ds-nav--inline .ds-nav__links", PHONE)).toEqual({ display: "flex", gap: "var(--ds-space-3)" });
  });
});

describe("v0.16.0 cards and prose", () => {
  it("spaces a bare h3 in a card by space-2", () => {
    expect(at(".ds-card > h3")["margin-bottom"]).toBe("var(--ds-space-2)");
  });

  it("lays a --column card out as a column whose second-to-last child grows", () => {
    expect(at(".ds-card--column")).toEqual({ display: "flex", "flex-direction": "column", gap: "var(--ds-space-2)" });
    expect(at(".ds-card--column > :nth-last-child(2)").flex).toBe("1 1 auto");
    expect(at(".ds-card--column > .ds-btn")).toEqual({ "margin-top": "var(--ds-space-2)", "align-self": "flex-start" });
  });

  it("spaces headings in prose like its paragraphs", () => {
    expect(at(".ds-prose :is(h1, h2, h3)")["margin-bottom"]).toBe("var(--ds-space-4)");
  });
});

describe("v0.16.0 footer", () => {
  it("pads space-8 above and space-5 below", () => {
    expect(at(".ds-footer").padding).toBe("var(--ds-space-8) 0 var(--ds-space-5)");
  });

  it("gives the identity block a row of its own under 1000px", () => {
    expect(at(".ds-footer__id", "(max-width: 999px)")["grid-column"]).toBe("1 / -1");
  });
});
