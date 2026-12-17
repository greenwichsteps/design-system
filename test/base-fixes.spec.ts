import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// GRE-736, v0.13.0. Base fixes that both Burnside apps carried as local overrides. Each is asserted
// against the built CSS with comments stripped, by exact selector and the media query it sits in,
// so a rule moved into the wrong query, or a comment naming the selector, cannot satisfy it.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const ui = strip(readFileSync(join(root, "dist/ui.css"), "utf8"));
const dark = strip(readFileSync(join(root, "dist/themes/dark.css"), "utf8"));

type Rule = { media: string; selector: string; decls: Record<string, string> };

// Walks the sheet by brace depth, so a rule inside @media carries its query and a flat rule ""
function rules(css: string): Rule[] {
  const out: Rule[] = [];
  const walk = (s: string, media: string) => {
    let i = 0;
    while (i < s.length) {
      const open = s.indexOf("{", i);
      if (open === -1) break;
      const head = s.slice(i, open).trim();
      let depth = 1;
      let j = open + 1;
      while (depth > 0 && j < s.length) {
        if (s[j] === "{") depth++;
        else if (s[j] === "}") depth--;
        j++;
      }
      const body = s.slice(open + 1, j - 1);
      if (head.startsWith("@media")) walk(body, head.replace(/^@media\s*/, "").replace(/\s+/g, " "));
      else if (!head.startsWith("@")) {
        const decls: Record<string, string> = {};
        for (const d of body.split(";")) {
          const k = d.indexOf(":");
          if (k > 0) decls[d.slice(0, k).trim()] = d.slice(k + 1).trim();
        }
        out.push({ media, selector: head.replace(/\s+/g, " "), decls });
      }
      i = j;
    }
  };
  walk(css, "");
  return out;
}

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
    // The optical shift moves 2px from the top to the bottom; the total is the field's 2 x space-3.
    expect(btn.padding).toBe("calc(var(--ds-space-3) - 2px) var(--ds-space-4) calc(var(--ds-space-3) + 2px)");
    expect(btn.border).toBe("1px solid transparent");
    const field = at(".ds-input, .ds-textarea, .ds-select");
    expect(field.padding).toBe("var(--ds-space-3) var(--ds-space-4)");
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
    expect(at(".ds-pagehead .ds-lede, :is(.ds-app, .ds-app-scope) .ds-lede")["font-size"]).toBe("var(--ds-text-base)");
  });

  it("starts the sidebar foot's notes and buttons at the nav text's edge", () => {
    expect(at(".ds-app__sidebar-foot .ds-note")["padding-inline"]).toBe("var(--ds-space-3)");
    expect(at(".ds-app__sidebar-foot .ds-btn")["margin-inline-start"]).toBe("var(--ds-space-3)");
  });

  it("gives small buttons, side-nav items and a lone link button 44px on a phone, in the app scope only", () => {
    expect(at(":where(.ds-app, .ds-app-scope) :is(.ds-btn--sm, .ds-sidenav__item)", PHONE)["min-block-size"]).toBe("var(--ds-tap-min)");
    expect(at(":where(.ds-app, .ds-app-scope) :is(div, li) > .ds-link:where(button):only-child", PHONE)["min-block-size"]).toBe("var(--ds-tap-min)");
    // A marketing nav fits its small buttons to the pixel at 320px: nothing outside the app scope
    // may set a minimum height on .ds-btn--sm.
    const leaks = all.filter((r) => /\.ds-btn--sm/.test(r.selector) && !/\.ds-app/.test(r.selector) && ("min-block-size" in r.decls || "min-height" in r.decls));
    expect(leaks.map((r) => `${r.media} ${r.selector}`)).toEqual([]);
  });

  it("under 460px puts Copy under the code and pads a settings list's rows less", () => {
    expect(at(".ds-code:has(> .ds-code__copy)", NARROW)["flex-direction"]).toBe("column");
    expect(at(".ds-settings .ds-list__row", NARROW)["padding-inline"]).toBe("var(--ds-space-3)");
  });
});
