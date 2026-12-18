// The widths the kit's media queries break at, for script that has to agree with the CSS
// (a matchMedia listener, say). CSS cannot read a custom property in a media query, so these are
// numbers, kept equal to the CSS by test/tokens.spec.ts. GRE-736.
//
//   narrow  460  @media (max-width: 460px)  a small phone: code blocks and settings rows tighten
//   compact 600  @media (max-width: 600px)  a search row of fields (.ds-fieldrow) goes to one column (GRE-739)
//   phone   720  @media (max-width: 720px)  the app shell and the marketing nav collapse
//   wide   1000  @media (max-width: 999px)  below this a four-column footer goes two-up
export const breakpoints = { narrow: 460, compact: 600, phone: 720, wide: 1000 } as const;
