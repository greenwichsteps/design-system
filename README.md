# @greenwichsteps/design-system

A shared, themeable, CSS-first design system for the Greenwich Steps family of products: install with `pnpm install`, build the published CSS/JS output with `pnpm build`, run the test suite with `pnpm test`, and consume it in another project as a git dependency pinned to a tag (e.g. `"@greenwichsteps/design-system": "github:greenwichsteps/design-system#v0.1.0"`), which resolves via its `prepare` script so `dist/` is built automatically on install.

## v0.18.0: buttons and fields are 44px

One visible change. `.ds-btn`, `.ds-input`, `.ds-textarea` and `.ds-select` take their vertical padding from a new token, `--ds-control-pad-y`, now 9px, so a button and a field are 44px at 16px, down from 50px. 44px is the common height for a site's buttons and fields, and still a finger's 44px. `--ds-control-h` is computed from the same token, so anything sized by it (`.ds-color`) shrinks with them. `.ds-btn--sm` keeps its 32px. A consumer that pinned its own control heights (Farnsworth's site pinned 48px) should drop those rules and let the kit set the height.

## v0.17.2: a button's label lifts 1px

One visible change. `.ds-btn` lifts its label 1px above the line box's middle, down from 2px, which read high: on Farnsworth's site the capitals sat 1.7px above the button's middle. It takes 1px from the top padding and gives it to the bottom, so the button's height does not change (50px at 16px). `.ds-btn--sm` already lifted 1px and is unchanged. A consumer that set its own button padding to undo or match the old 2px lift should check its buttons again.

## v0.17.1: hidden means hidden, dashboard corners on sign-in, the field row's breakpoint

Two visible changes, each a fix to v0.17.0's dashboard patterns, and a named breakpoint.

- **Hidden means hidden, on every element.** The reset adds `[hidden]:not([hidden="until-found" i]) { display: none !important; }`. The browser's own `[hidden]` rule loses to any author rule that sets `display`, so a hidden `.ds-message__close` (`display: grid`) or `.ds-btn` (`inline-flex`) used to draw anyway, and a consumer's `display: block` on `.ds-help` left a hidden hint taking space. `!important` is what lets one base rule outrank every component's `display`; the kit sets `display` `!important` nowhere else. `hidden="until-found"` is left to the browser, which keeps its box for find-in-page. A consumer can no longer show an element marked `hidden` with CSS: remove the attribute instead.
- **The sign-in shell has the dashboard's corners.** `.ds-auth` is in the app scope wherever `.ds-app-scope` is: the radius tokens (8px and 12px, not 10px and 16px), the 16px lede, and, below 720px, 44px small buttons and lone link-buttons. No opt-in class is needed.
- **`.ds-fieldrow` keeps its 600px, now a named breakpoint.** `breakpoints` gains `compact: 600`, so it is `{ narrow: 460, compact: 600, phone: 720, wide: 1000 }`, and every width ui.css breaks at is one of them. The row does not stack at the phone breakpoint: between 600px and 720px the app shell is already one column, so the row has the page's full width and fits, while stacked each control ran the card's width and Search sat on a line of its own.
- **`.ds-fieldrow` also stacks when the row itself is narrow.** It is its own container (`container: ds-fieldrow / inline-size`), and under 33rem each item spans every column, which is one column. Just above 720px the app shell's sidebar is back and the row had about 360px, so its select shrank to 66px and showed no text. 33rem holds the 12rem field, the button, the gaps and about 14rem for the select. Inline-size containment means the row fills its container and its width never comes from its content, so do not put it where it would shrink to fit. A container query reads a component's own width, which no script can ask `matchMedia` for, so it is not in `breakpoints`; `test/tokens.spec.ts` lists each one by name and width instead.

## v0.17.0: dashboard patterns

The application-screen patterns Burnside's admin and Hosted each wrote for themselves, with the values they drew, so moving a screen onto them changes nothing on screen. Spacing and structure only: colour comes from the theme's tokens.

- **`.ds-auth`, the sign-in shell**, for a screen outside `.ds-app`: three rows a screen tall (a header, the column centred in the space left, a footer). `.ds-auth__box` is the column, at `--ds-measure-column`; a `.ds-h1` in it is centred and stands space-5 off a card, or space-3 above an intro, which then stands space-5 off the card. A `.ds-lede` in the shell is body size and centred. `.ds-auth__mark` is the header's wordmark at `--ds-brand-nav-h`, `.ds-auth__action` centres a lone action, and `.ds-auth__links` centres the footer's links. The header and footer are plain children and take no class of their own. The shell does not opt into `.ds-app-scope`, so its corners are the marketing radii.
- **`.ds-app__brand`**, the sidebar's brand: a button or link with its chrome stripped, inset to the side-nav text, its image at the theme's `--ds-brand-side-h`, and level with the menu button in `.ds-app__bar`.
- **List rows.** `.ds-list__row--link` makes a whole row the hit area of its `.ds-list__link` (one control for the keyboard and a screen reader, stretched over the row by its `::after`) and tints it on hover. `.ds-list__link` is the row's name, bold, a `<button>` drawn as a link. `.ds-list__extra` is a full-width line under a row's cells that takes no line when empty.
- **`.ds-crumbs`**, a breadcrumb: an `<ol>` in small text with a muted slash between items.
- **`.ds-field--inline`**, a field on one line: the input takes the slack, its action sits beside it, and a hint takes the whole line under the input.
- **`.ds-savebar`**, a form's Save that sticks to the window's bottom edge, the status region taking the slack. While one is on the page, `html` takes `scroll-padding-bottom: 5rem` so a field scrolled into view stops above it.
- **`.ds-fieldrow`**, a search form's row: a field sized to its content, a field taking the slack, and a button level with the controls, with labels, controls and help each on a shared line (subgrid). One column under 600px.
- **`.ds-choices` / `.ds-choice`**, a radio group drawn as equal outlined tiles, the chosen one edged in the accent. The native radio stays the control.
- **`.ds-color`**, an `<input type="color">` drawn as a control as tall as a field; faded and `not-allowed` when disabled.
- **`.ds-message--float`** floats its live region's `.ds-message` at the top of the window, over the page, with the pop shadow. **`.ds-message__close`** is its 44px close in the top-right corner.

## v0.16.0: site patterns

The marketing-page patterns Burnside's website wrote for itself, with the values it drew.

**Breaking for any page on the old section defaults.** `.ds-section` now pads 5rem above and below (3.5rem under 720px) instead of space-8 (48px), and neighbouring sections no longer draw a hairline between them. A consumer that kept the old rhythm should set its own `padding-block` and `border-top` on `.ds-section`. Farnsworth pins v0.9.1 and is unaffected until it re-pins.

- **Section head.** `.ds-section__head` centres a section's heading block and leaves `--ds-section-head-gap` under it. Inside it, `.ds-section__title` is the section size (3rem, 2.25rem on a phone) and `.ds-section__intro` is a `.ds-lede` capped at the intro measure (17px on a phone). A title on its own, outside a head, keeps its space-5 margin.
- **`.ds-bands`**, on a container of sections, alternates the page and surface colours by position. A `.ds-card` on a surface band takes the page colour.
- **Hero.** A `.ds-display` in a `.ds-hero` steps down with the viewport (`--ds-text-hero`) and balances its lines. `.ds-hero__lede` is capped at `--ds-measure-lede` (52ch, was 46ch).
- **`.ds-faq`**, a list of `<details>` capped at the intro measure and centred, with a rule under each question and the answer muted.
- **Nav.** `.ds-nav__link` drops the underline and goes to the text colour on hover. Nav links and `.ds-nav__brand` get about 44px of hit area with no layout change. `.ds-nav__links--end` pushes the links beside what follows them, and `.ds-nav--inline` keeps them in the bar on a phone instead of behind a menu button.
- **Cards.** A bare `<h3>` in a `.ds-card` sits space-2 above the copy. `.ds-card--column` lays a card out as a column whose body grows, so the buttons that end a row of cards line up.
- **Prose.** Headings in `.ds-prose` take the same space-4 under them as its paragraphs.
- **Footer.** `.ds-footer` pads space-5 at the bottom (was space-8). Under 1000px `.ds-footer__id` takes a row of its own.

## v0.15.0: layout primitives

Classes that Burnside's website, dashboard and Hosted each wrote for themselves. Each one has the values those pages used, so moving a page onto them changes nothing on screen.

- **`.ds-cluster`, things in a line.** A row that wraps when it runs out of room, starts at the left and centres its items on one another, with a space-3 gap. `--tight` closes the gap between wrapped rows to space-2, `--between` pushes the first and last items to the ends, and `--fill` shares the row equally among its items, one per row under 460px. It sets no margin, so in a `.ds-stack` it keeps the stack's gap.
- **`.ds-sr-only`** is read by a screen reader and not drawn: a 1px clipped box, still in the tab order and the accessibility tree, so it works on a hidden radio or a group's `<legend>`.
- **`.ds-only-light` / `.ds-only-dark`** pin one of a pair of images to each theme, by `[data-theme]`, for a wordmark drawn in light and dark ink.
- **`.ds-h3` and `.ds-h4`**, sans headings below `.ds-h2`, at weight 700: the sans ships 400, 500 and 700, so a 600 already drew at 700. `.ds-h3` is 1.17rem (18.72px at 16px), the size a browser gives a bare `<h3>`, which the pages these replace drew. `.ds-h4` is the body size. Neither sets a margin or a line height.
- **`.ds-numbered`**, a numbered list whose numbers sit at the content edge and whose wrapped lines hang under the text. Give the list `role="list"`. No margin of its own.
- **`.ds-disclosure`**, a `<details>` whose `<summary>` is a row with a chevron at its end that turns when it opens. `.ds-disclosure__title` is 700 and drops a `.ds-card__title`'s bottom margin when it sits on one.
- **`.ds-btn--block`**, a button as wide as its container.

## v0.14.0: tokens for what the sites hard-coded

Every new token equals the value the sites wrote by hand, so this release changes nothing on screen.

- **Spacing:** `--ds-space-9` (56px) and `--ds-space-12` (80px). Three names for a marketing section's rhythm read them: `--ds-section-pad` (5rem), `--ds-section-pad-sm` (3.5rem, for phones) and `--ds-section-head-gap` (3.5rem, between the heading block and the content). They are in rem so they grow with a reader's default font size. `.ds-section` does not use them yet.
- **Sizes:** `--ds-tap-min` (44px), now behind every 44px phone target in the kit, and `--ds-control-h`, the height of a field: `calc(1lh + 2 * var(--ds-space-3) + 2px)`, 50px at 16px. `1lh` resolves where the token is used, so it follows that element's font size.
- **Type:** `--ds-text-title` (1.5rem, the app page title), `--ds-text-section` (3rem) and `--ds-text-section-sm` (2.25rem) for a marketing section title, `--ds-text-lede-sm` (1.0625rem) for the intro under it on a phone, and `--ds-text-hero`, `clamp(2.25rem, 5.5vw, 4rem)`.
- **Measures:** `--ds-measure-intro` (40rem), `--ds-measure-lede` (52ch), `--ds-measure-prose` (68ch, now behind `.ds-prose`) and `--ds-measure-column` (480px, now behind `dialog.ds-modal`). A `ch` measure counts the characters of the element that uses it.
- **Typefaces belong to the theme.** The five `--ds-font-*` stacks moved from the shared tokens into `themes/burnside.css` and `themes/farnsworth.css`, with the same values, so both brands draw exactly as before. The shared tokens keep system-font fallbacks that name no brand face. A page that loads `tokens.css` without a brand theme now draws in system fonts.
- **Brand:** `themes/burnside.css` sets `--ds-brand-side-h` (22px), the mark in an app sidebar.
- **Breakpoints:** `ui.mjs` exports `breakpoints`, `{ narrow: 460, phone: 720, wide: 1000 }`. The kit's CSS breaks at `max-width: 460px` and `max-width: 720px`; `wide` is for a four-column footer that goes two-up at `max-width: 999px`. CSS cannot read a custom property inside a media query, so these are numbers for script.
- `.ds-sidenav__item` reads `--ds-text-sm` (14px at 16px) instead of a fixed `14px`, so it now follows a reader's browser font size like the text around it.

## v0.13.0: buttons as tall as fields, and base fixes

- **A button is as tall as a field.** `.ds-btn` takes the field's line box (`line-height: 1.5`) and the same padding total and border as `.ds-input`, so it is 50px at 16px, up from 42px, and a button beside a field lines up with it at any font size. The label keeps its 2px optical lift. `.ds-btn--sm` keeps its 32px.
- **The browser's own controls follow the theme.** `html` declares `color-scheme: light` and `themes/dark.css` declares `dark`, so scrollbars, native pickers and form controls draw dark on a dark page.
- **A modal dialog opens in the middle of the window.** `dialog.ds-modal` takes `margin: auto`, which the reset's `* { margin: 0 }` had taken away.
- **A link that is a `<button>` looks like a link.** `.ds-link` on a `<button>` drops the button's background, border and padding and takes the size of the text around it. It is one class of specificity, so a class of your own on the same button still wins.
- **Smaller fixes:** an empty `[role="status"]` in a `.ds-stack` takes no gap; a `.ds-check` box keeps its size when its label wraps; a disabled `.ds-btn` reports `cursor: default`; `.ds-shell`'s main column can shrink below its content; a `.ds-lede` is 16px anywhere under `.ds-app` or `.ds-app-scope`; notes and buttons in `.ds-app__sidebar-foot` start at the nav text's edge.
- **Phones:** inside `.ds-app` or `.ds-app-scope`, below 720px, `.ds-btn--sm`, `.ds-sidenav__item` and a link-button that stands alone are at least 44px tall. Marketing pages are left alone, because their navs fit small buttons to the pixel. Below 460px a `.ds-code` with Copy puts the button under the code, and a `.ds-list` row inside `.ds-settings` pads less.

This changes how existing pages look: every regular button is 8px taller, a dark page's scrollbars turn dark, and an open modal moves to the centre.

## v0.12.0: controls you can see, and a phone menu

- **A control's edge is 3:1.** Fields (`.ds-input`, `.ds-textarea`, `.ds-select`), outlined buttons (`.ds-btn--secondary`) and the toggle's off track now use a new token, `--ds-border-control`: `#8A877F` in light (3.6:1 on white, 3.2:1 on paper) and `#70717A` in dark (3.5:1 on the dark surface). They used the hairline, `--ds-border`, which is 1.4:1 on white and too faint to show where a field is (WCAG 1.4.11).
- `--ds-border` is unchanged and still draws dividers, cards, lists and tables, which aren't controls.

- **A phone menu for the app shell.** Put the sidebar's brand and a button with `.ds-app__menu-toggle` directly in `.ds-app__bar`, and everything else in `.ds-app__menu`. Below 720px the sidebar is then one row and the menu opens under it, over the page, while the sidebar has `.is-open`; above 720px the button is hidden and nothing changes. You wire the button: `aria-expanded`, Esc, and closing the menu when an item is chosen. A sidebar without the two wrappers keeps the wrapped row.

This changes how existing pages look: every field and outlined button gets a darker edge. A project theme that sets `--ds-border` for its own controls should set `--ds-border-control` too.

## v0.11.1: button labels centred by eye

- **A button's label sits optically centred.** A label is mostly lowercase, so its ink sat below the button's middle: 1.5px low on `.ds-btn` and 1px low on `.ds-btn--sm`, measured in Chromium with GT America Medium. `.ds-btn` now takes 2px from its top padding and adds it to the bottom, and `.ds-btn--sm` 1px, so the label rises and the button's height does not change.

## v0.11.0: menu lists, fieldsets and the phone sidebar foot

- **A menu list has no bullets.** `.ds-menu__list` sets `list-style: none` and `margin: 0`, so a menu written as `<ul>` no longer shows a marker beside each item.
- **A fieldset field has no browser box.** `fieldset.ds-field` drops the default border, padding and margin, so a radio or checkbox group sits like any other field. Its legend gets the field's gap as a bottom margin, since a rendered legend is not a grid item.
- **The sidebar foot wraps on phones.** Below 720px `.ds-app__sidebar-foot` is a wrapping row like the nav above it, instead of a column of four lines above every page.

## v0.10.0: visible focus, readable links, scrolling tabs

- **Focus is an outline.** `:focus-visible` draws `3px solid var(--ds-focus-color)` with a 2px offset, replacing the 14% accent-tint box-shadow, which measured 1.16:1 to 1.19:1 on every surface and disappeared entirely in forced-colours mode. `--ds-focus-color` is new and defaults to `--ds-accent-solid`. `--ds-focus-ring` is still defined but the kit no longer uses it.
- **Links read at 4.5:1 in both themes.** New `--ds-accent-text`, used by `.ds-link`, defaults to `--ds-accent`. Burnside sets it to `#B81866` on light (its pink measures 2.76:1 on paper) and back to the pink on dark. The brand pink itself is unchanged.
- **Tab bars scroll on narrow screens.** `.ds-tabs__list` scrolls inside itself instead of widening the page, and each tab keeps its size; a focused tab's outline is drawn inside the tab, since the strip clips.
- Each brand file declares `--ds-accent-text` and `--ds-focus-color` itself, so a page loading two brand files gives each brand its own.
- The accent contract (two values per theme where text is involved) is written down in `PATTERNS.md`, and `test/accent-contrast.spec.ts` measures every accent pair for every brand in both themes.

Consumers carrying local overrides for any of these can delete them.

## v0.9.5: long tokens in a code block break

In a `.ds-code` block with a Copy button, the code breaks a long unbroken token (a URL in a snippet) instead of scrolling. A scrolling column is a region axe flags as unreachable by keyboard; v0.9.4 made one wherever such a token met a narrow screen. A `<pre>` still scrolls, since it does not wrap.

## v0.9.4: app shell alignment and the code block's Copy button

- Above 720px `.ds-app__sidebar` has the same top padding as `.ds-app__main` (`--ds-space-6`), so the brand's top meets the page title's. The phone band keeps 16px.
- `.ds-pagehead` aligns to the top, so an action's top meets the title's rather than the lede's bottom.
- A `.ds-code` block with a `.ds-code__copy` button becomes a row: the code takes the remaining width (wrapping, or scrolling inside its own column if it is a `<pre>`) and the button keeps its own column, so it never covers a line of code.

## v0.9.3: sidenav items in the phone row

Under 720px `.ds-sidenav__item` sizes to its content (`width: auto`), so items sit several to a line instead of one per line; the column above 720px is unchanged.

## v0.9.2: contrast and app-set fixes

- Danger and success badges and the invalid field hint now clear 4.5:1 in light and dark, on their own tint over the page, a card and a raised surface. Their text is the tone mixed 60/40 into `--ds-text`, as `.ds-message` already does. Before, dark badges measured 2.6 to 3.2:1 and the dark hint 3.2 to 3.9:1.
- `.ds-sidenav__item` renders the same as an `<a>` or a `<button>`: the rule resets background, border, font, alignment, width, cursor and appearance.
- `.ds-menu--end` opens the list leftward from the menu's right edge, for a menu at the end of a row, so the list stays inside a narrow viewport.
- `.ds-list__main` is `flex: 1 1 0` with a 12rem floor, so a long name shares the row with the trailing action instead of wrapping the action onto its own line, and a crowded row wraps its trailing items to the next line, aligned to the row's end (a row with a main cell packs to the end), rather than squeezing the name. Unbreakable strings break instead of overflowing.
- Token change: the dark `--ds-ink-muted` goes from `#8A8891` to `#8D8B94`, so muted text on `--ds-surface-raised` clears 4.5:1 (4.37 to 4.54:1). It affects every use of `--ds-text-muted` under `[data-theme="dark"]`: `.ds-lede`, `.ds-note`, `.ds-help`, `.ds-hero__lede`, table headers, tabs, footer text and links, `.ds-stat__label`, `.ds-empty` and `.ds-sidenav__item`. Muted text on the dark page and surface becomes slightly lighter (5.31 to 5.53:1 and 4.81 to 5.01:1). Light is unchanged.

## v0.9.1: nested stacks keep their own gap

A plain `.ds-stack` nested inside `.ds-stack--loose` (or `--tight`) used to inherit the outer gap, because the margin read a custom property and custom properties inherit, so its children sat 32px (or 8px) apart instead of 16px. The margin rules are now keyed on the parent's class (`.ds-stack > * + *`, `.ds-stack--tight > * + *`, `.ds-stack--loose > * + *`) and read no variable, so a stack's gap comes only from its own class and the gap above a nested stack comes from its parent. `--ds-stack-gap` is still set on each stack for consumers that read it, but no rule uses it for margins. 
Migration: a plain stack inside a loose one tightens its children from 32px to 16px; a plain stack inside a tight one loosens its children from 8px to 16px. The gap above a nested stack is unchanged, because it comes from the parent. Setting `--ds-stack-gap` yourself no longer changes any gap; it is published for reading only. A modifier now spaces its children even without `.ds-stack` (before, it set only the variable), so always pair `ds-stack` with a modifier.

## v0.9.0: app set

Patterns for application screens such as a dashboard, all in `components/app.css`.
Nothing outside `.ds-app` changes: every rule is scoped to `.ds-app` or carries its
own `ds-*` class, so marketing pages are untouched.

| Class | What it is for |
| --- | --- |
| `.ds-stack` (`--tight`, `--loose`) | Vertical rhythm between direct children. Sets no display, so it composes with any container. |
| `.ds-app` | The app shell: a sidebar column and a main column. Below 720px it becomes one column with the sidebar above the page. |
| `.ds-app__sidebar`, `.ds-app__main` | The two columns. The main may shrink below its content width. |
| `.ds-sidenav`, `.ds-sidenav__item` | Side navigation. Mark the current page with `aria-current="page"`. |
| `.ds-pagehead`, `__title`, `__actions` | Page header: title and lede left, actions right, wrapping when narrow. The title is the sans face. |
| `.ds-app__sidebar-foot` | The bottom of the sidebar (a plan box, the account). Above 720px the sidebar is pinned to the viewport and the foot sits at its bottom; below 720px it follows the nav. |
| `.ds-list`, `.ds-list__row`, `.ds-list__main` | Rows in one bordered surface, divided by a hairline. Wrap a row's text in `.ds-list__main` and it takes the spare width, so a trailing action (a menu button) sits at the end with no margins. |
| `.ds-settings`, `__section`, `__aside`, `__body` | Settings sections: title and help beside the fields, stacking on a narrow screen with no media query. |
| `.ds-message` (`--danger`, `--success`) | An inline notice in a block. Three tones: neutral (no modifier), danger and success. Not a badge, so never a pill. |
| `.ds-app-scope` | Opts a screen outside the grid shell into the app radii, e.g. a sign-in card. |

Inside `.ds-app` the radii are re-scoped: `--ds-radius-md` is 8px and
`--ds-radius-lg` is 12px, so every component there inherits tighter corners with no
extra class. Outside `.ds-app` the tokens are unchanged, unless an ancestor carries
`.ds-app-scope`: put it on a sign-in card or any screen outside the grid shell to opt
in to the same radii.

`.ds-list` sets `list-style: none`, so a numbered steps list written as `<ol class="ds-list">`
shows no numbers: write the numbers in the markup.

`.ds-shell` is unchanged and is not the app shell. Use `.ds-app` for application
screens.

`.ds-lede` keeps its own small top margin, so a lede placed directly in a
`.ds-stack` sits closer to the heading above it than other stack children do. This
is deliberate: a lede belongs to its heading.

The release only adds, so upgrading changes no existing page.

## v0.8.0: text roles, `.ds-lede` and `.ds-note`

Two new classes, so every kind of supporting sentence has a class named for
what it is:

| Sentence | Markup |
| --- | --- |
| Ordinary paragraph | plain `<p>`, no class |
| The one sentence right under a heading | `.ds-lede` |
| Small print: footnote, aside, the line beside a price | `.ds-note` |
| Hint attached to a form field | `.ds-help` |

`.ds-lede` is 20px in the muted colour, with a small top margin because it
always follows a heading. It has no width cap or alignment of its own: the
screen it sits on decides.

`.ds-note` looks the same as `.ds-help` (14px, muted). The difference is
meaning. A hint belongs to a field and turns red with it when the field is
invalid; a note never does. Use `.ds-help` only for a hint attached to a
form field, ideally linked with `aria-describedby`.

`.ds-hero__lede` is unchanged at body size (16px). It is not an alias of
`.ds-lede`.

The release only adds, so upgrading changes no existing page.

## v0.7.1: the nav toggle is now the kit's job, and it fixes a live bug

`[data-ds-nav-toggle]` is hidden by default and revealed below 720px, the
same breakpoint that hides `.ds-nav__links`: a nav shows its links or its
toggle, never both. It also carries `flex-shrink: 0`, because it is the only
shrinkable child in the `.ds-nav` flex row and would otherwise fall under the
24px tap-target minimum at narrow widths.

This is a fix, not just deduplication. `[data-ds-nav-toggle]` and
`.ds-iconbtn` share the same specificity, (0,1,0), and `button.css` sorts
before `layout.css`, so the toggle rule's `display` was winning and turning
`.ds-iconbtn`'s `inline-grid` box into a flex one. `.ds-iconbtn` centres with
`place-items: center`, which expands to `align-items` and `justify-items`.
`align-items` still applies on a flex container, so the glyph stayed
vertically centred, but `justify-items` does nothing there, and nothing else
declared `justify-content`, which defaults to `flex-start`. So the glyph
packed to the left edge of its 40px box rather than sitting centred. The
promoted rule now carries `align-items: center; justify-content: center` to
restore full centring. Both consuming sites ship that left-packed glyph
today, because the rule each declared locally was byte-identical and never
declared `justify-content` either.

If you declare this rule locally, delete it: it duplicates the kit for no
benefit. Deleting is housekeeping, not a prerequisite for the fix. CSS
cascades per property, and your local rule declares only `display` and
`flex-shrink`, never `align-items` or `justify-content`, so there is no
competing declaration for the two properties the kit now sets. The centring
lands on upgrade whether or not you keep your local copy.

**Escape hatch.** The `[data-ds-nav-toggle]` selector is deliberately bare
and unscoped, not tied to `.ds-nav`, so it works for any element carrying
that attribute. If you need the toggle visible at every width instead, for
instance reusing the attribute pair for something other than a nav,
declare your own `[data-ds-nav-toggle]` rule after `ui.css` in your
stylesheet load order. Your rule and the kit's are equal specificity,
(0,1,0), and equal specificity resolves by source order, so loading after
the kit wins.

## v0.7.0 breaking change: header markup

`.ds-header` is new and the header must be restructured. Before:

```html
<div class="ds-container"><header class="ds-nav">…</header></div>
```

After:

```html
<header class="ds-header"><div class="ds-container"><div class="ds-nav">…</div></div></header>
```

`position: sticky` is bounded by the parent's content box, so the old nesting
gave the bar zero travel and no amount of CSS would have made it stick. Do not
collapse `.ds-container` and `.ds-nav` onto one element: `.ds-nav`'s padding
would zero the container's `padding-inline` and misalign the bar by 24px.

Call `initStickyHeader()` (or `initAll()`) to get the scroll hairline and the
`--ds-header-h` measurement that `scroll-padding-top` uses for anchor offsets.

Brand marks are sized by `--ds-brand-nav-h` and `--ds-brand-foot-h` per theme;
`.ds-nav__brand` no longer sets a height.

**That new height rule can silently outrank your own.** `components/layout.css`
adds `.ds-nav__brand img { height: var(--ds-brand-nav-h, 26px) }`, specificity
(0,1,1). If your own image rule is equal or lower specificity, the kit now wins
where before there was no competing rule at all, and your mark quietly resizes
with no error anywhere: Burnside's live markup is
`<a class="ds-nav__brand site-lockup"><img class="site-lockup__word">` with
`.site-lockup__word { height: 2rem }` at (0,1,0), one point below the kit's
rule. On upgrade its nav mark drops from 32px to 26px, about 20% smaller,
while still drawing the two-line stacked wordmark, with nothing in Burnside's
own CSS pointing at the cause. Check every `<img>` inside `.ds-nav__brand`
against this before upgrading, and raise your own selector's specificity if it
needs to win.

**The footer has the same trap pointing the other way, and it is larger.**
`components/footer.css` adds `.ds-footer__id img { height: var(--ds-brand-foot-h, 32px) }`,
also (0,1,1), and `--ds-brand-foot-h` is 81px for Burnside because the footer
slot is sized for the two-line stacked mark. Burnside's live footer rule sits
at (0,1,0) and draws its mark at 2rem, so on upgrade that mark does not shrink
by a fifth like the nav's, it jumps from 32px to 81px, roughly two and a half
times, and it will be whatever asset the markup currently points at rather
than the stacked one that height was calibrated for. Decide which mark belongs
in your footer before you upgrade, not after.

Four more things worth knowing before you upgrade:

- `position: sticky` silently no-ops under `overflow: hidden`,
  `overflow-x: hidden` or `overflow: clip` on any ancestor of `.ds-header`.
  Neither Burnside nor Farnsworth has this today, so this is preventive, but
  it is the most common way a sticky header stops sticking with no error
  anywhere.
- Every `<h1>`, `<h2>` and `.ds-display` moves from a synthetic 700 to real
  Canela at 400. This is the most visually obvious change in the release:
  headings get lighter, not just repositioned.
- The scale tightened: `.ds-nav` padding-block halved from `--ds-space-4` to
  `--ds-space-2`, `.ds-nav__links` font-size dropped to `--ds-text-sm`, and
  `.ds-btn` horizontal padding moved from `--ds-space-5` to `--ds-space-4`.
- Two new promoted class families ship: `.ds-section` (vertical rhythm for
  stacked marketing sections) and the `.ds-footer__*` shell (grouped link
  footer with an identity block and a baseline row). Both consuming sites
  carry local equivalents of these (`.site-section`, `.site-foot`) that
  should be retired in favor of the kit versions once each site adopts them.
