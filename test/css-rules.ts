// Parses a stylesheet into flat rules, each carrying the @media query it sits in ("" for none).
// Shared by the specs that assert kit rules by exact selector and query.
export type Rule = { media: string; selector: string; decls: Record<string, string> };

// Walks the sheet by brace depth, so a rule inside @media carries its query and a flat rule ""
export function rules(css: string): Rule[] {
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
      // A container query keeps its at-keyword, so it cannot be mistaken for a media query.
      else if (head.startsWith("@container")) walk(body, head.replace(/\s+/g, " "));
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

