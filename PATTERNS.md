# Pattern ledger

Project-local page compositions across the family. Add a row when you build one.
Promotion rule: a pattern used by **≥2 projects** graduates to a real component
in `components/` (mark its row "promoted → components/<file>").

| Pattern | Project(s) | Added | Purpose | Link |
|---|---|---|---|---|
| hero | burnside-www, burnside-hosted | 2026-07-25 | Display headline, lede, and paired CTAs for a marketing landing page | promoted → `components/hero.css` (`.ds-hero`) |
| feature-grid | burnside-www | 2026-07-25 | Grid of kit cards presenting product capabilities | **Retired GRE-163.** The `#features` grid was removed from `www/web/index.html`; its claims were redistributed into `#issue` (tag vocabulary), `#data` (token custody, Shadow DOM isolation), and `#faq` (free plan). |
| pricing-card | burnside-www | 2026-07-25 | Tier card with a name, price, description, and a single action. Built on `.ds-card`; the tier name is `.ds-h3` (v0.15.0). | promoted → `components/card.css` (`.ds-card--column`, v0.16.0, GRE-736). The description's extra space above it stays local (`www/web/styles.css` `.site-tier`). |
| hero-left | burnside-www | 2026-07-27 | Left-aligned hero carrying a copyable install prompt as its primary action; overrides `.ds-hero` centring | **Retired GRE-166.** This branch reverted `.site-hero` to centred and removed the copyable install prompt in favour of the tabbed install card. |
| install-card | burnside-www | 2026-07-29 | Tabbed install card with a CSS-only tab and selector mechanism (radio inputs plus sibling combinator); JS only for the clipboard | `www/web/styles.css` `.site-ic` |
| section | burnside-www, farnsworth-www | 2026-08-01 | Vertical rhythm for a marketing page's stacked content blocks, a centred heading block, and bands that alternate by position | promoted → `components/section.css` (`.ds-section`, `.ds-section__head`, `__title`, `__intro`, `.ds-bands`). v0.16.0 (GRE-736): 5rem/3.5rem and no divider, both sites' values; Burnside's head and bands moved in. |
| footer | burnside-www, farnsworth-www | 2026-08-01 | Grouped link footer with an identity block and a baseline row | promoted → `components/footer.css` (`.ds-footer__cols`). Structure only: per-consumer `grid-template-columns` overrides stay local, because track ratios are tuned to a specific set of groups. Under 1000px `.ds-footer__id` takes a row of its own (v0.16.0, GRE-736): `auto-fit` would hand it a track sized to the groups, and `reset.css`'s `img { max-width: 100% }` then squishes any mark wider than that track. Farnsworth's is 7.41:1 and wants 237px at `--ds-brand-foot-h`, against a 147.5px track at 375px. |
| nav-toggle | burnside-www, farnsworth-www | 2026-08-02 | Hide the nav toggle above the breakpoint that reveals the links, and stop it shrinking under the tap-target minimum | promoted → `components/layout.css` (`[data-ds-nav-toggle]`). Selector is deliberately bare and unscoped, specificity (0,1,0), the minimum a consumer needs to beat to override it; scoping it later (e.g. to `.ds-nav [data-ds-nav-toggle]`) would raise specificity and is a breaking change. |
| app set | burnside-hosted, burnside-admin | 2026-11-24 | Patterns for application screens: stack rhythm, sidebar shell and nav, page header, list, settings sections, inline message | `components/app.css` (`.ds-app`, `.ds-stack`). Added by design for GRE-615, not by promotion. |
| layout primitives | burnside-www, burnside-admin, burnside-hosted | 2026-12-16 | Things in a line, screen-reader-only text, a theme-pinned image pair, sans subheads, a numbered list with hanging lines, a details row with a chevron, a full-width button | promoted → `components/layout.css` (`.ds-cluster`), `components/misc.css` (`.ds-sr-only`, `.ds-only-light`/`.ds-only-dark`, `.ds-numbered`, `.ds-disclosure`), `components/type.css` (`.ds-h3`, `.ds-h4`), `components/button.css` (`.ds-btn--block`). GRE-736. |
| site patterns | burnside-www, farnsworth-www | 2026-12-17 | A marketing page's hero type, FAQ, nav links and their hit areas, prose headings, card headings, and the footer's bottom padding | promoted → `components/hero.css` (`.ds-hero .ds-display`, the 52ch lede), `components/section.css` (`.ds-faq`), `components/layout.css` (`.ds-nav__link`, `.ds-nav__links--end`, `.ds-nav--inline`, the nav hit areas, the `.ds-footer` padding), `components/card.css` (`.ds-card > h3`), `components/type.css` (`.ds-prose` headings), `components/footer.css` (the narrow `.ds-footer__id` row). GRE-736. |
| dashboard patterns | burnside-admin, burnside-hosted | 2026-12-17 | The sign-in shell, the sidebar brand, whole-row links in a list, a breadcrumb, a one-line field, a sticky save bar, a search row of fields, radio tiles, a colour input, and a floating message with its close | promoted → `components/app.css` (`.ds-auth`, `.ds-app__brand`, `.ds-list__row--link`, `.ds-list__link`, `.ds-list__extra`, `.ds-crumbs`, `.ds-savebar`, `.ds-message--float`, `.ds-message__close`), `components/form.css` (`.ds-field--inline`, `.ds-fieldrow`, `.ds-color`, `.ds-choices`, `.ds-choice`). v0.17.0, GRE-736. |

## Accent contract (GRE-227)

A brand's accent is **two values, one per theme**, wherever it meets text. Clearing 4.5:1 on
`--ds-paper` needs relative luminance at or below 0.158; clearing it on `--ds-bg` needs at or
above 0.205. The ranges do not overlap, so no single colour can do both: the split is forced,
not a preference.

- `--ds-accent` is the brand colour, for fills, borders, tints and the wordmark. It may serve one
  theme only.
- `--ds-accent-text` is what text in the accent uses (`.ds-link`). It defaults to `--ds-accent`; a
  brand whose accent fails one theme overrides it for that theme (Burnside: `#B81866` on light,
  its pink on dark). Farnsworth instead swaps `--ds-accent` itself in its dark block.
- `--ds-focus-color` draws the focus outline and needs 3:1 on every surface; it defaults to
  `--ds-accent-solid`.
- `test/accent-contrast.spec.ts` measures every one of these pairs, for every brand, in both
  themes. A new brand is covered by adding its name there.

## Identity rules

**No lockup.** `icon` and `wordmark` are separate masters per brand, never
combined into a third file. Verified in a real nav at 760px and 375px: the
stacked wordmark holds unaided, and adding the icon made it busier rather than
better. The icon already appears beside the name as text in a browser tab, a
GitHub avatar and the widget badge, so recognition transfer happens without a
lockup asset. A lockup file would need clear-space and minimum-size rules no
test can enforce.

**Short forms are permitted; lockups are not.** A brand may ship a short
wordmark for constrained horizontal slots, such as `wordmark-short.svg` drawing
"Burnside." for a sticky nav where the stacked mark would either halve the glyph
size or double the bar height. The condition is strict: a short form is the same
wordmark rendered short, produced by the same script from the same font with the
same tracking, and it **never changes the accessible name**. Every Burnside
variant carries `aria-label="Burnside Steps"` and consumers set the full name in
`alt`, whatever the mark draws. This is not a licence for a third design; it is a
second rendering of the one wordmark.

**Dark mode.** Each master carries its own `@media (prefers-color-scheme: dark)`
block, which makes a single external SVG self-inverting even inside an `<img>`.
This replaces `currentColor`, which only resolves when the SVG is inlined.
Because the query follows the OS rather than the local background, pinned
`-light` and `-dark` variants ship alongside for contexts that must be fixed.

**Rasters come from the pinned variants, never the master.** resvg applies
`<style>` class rules but ignores every `@media` block, so rastering the master
silently yields the light variant.

**Outlining is one-time and local; rasterising is the build.** The wordmark is
outlined by `burnsidesteps/scripts/outline-wordmark.mjs` against the licensed GT
America file, which is gitignored there and must never enter this public repo.
