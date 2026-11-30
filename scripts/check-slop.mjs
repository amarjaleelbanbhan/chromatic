import fs from "node:fs";
import path from "node:path";

const SRC_DIR = path.resolve(process.cwd(), "src");

const ALLOWED_EXTERNAL_PACKAGES = new Set([
  "react",
  "react-dom",
  "next",
  "zustand",
  "motion",
]);

const FORBIDDEN_TAILWIND_PALETTE =
  /\b(?:bg|text|border|ring|fill|stroke|from|via|to)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g;

const EMOJI_REGEX = /\p{Extended_Pictographic}/u;

const FORBIDDEN_PATTERNS = [
  { name: "backdrop-blur or backdrop-filter", regex: /\bbackdrop-(?:blur|filter)\b|backdrop-filter\s*:/g },
  { name: "rounded-2xl uniform pill", regex: /\brounded-2xl\b/g },
  { name: "multi-hue Tailwind gradient", regex: /\bbg-gradient-to-[a-z]+\b/g },
  { name: "blurred glow box-shadow", regex: /box-shadow\s*:\s*[^;]*\d+px\s+\d+px\s+[1-9]\d*px/gi },
];

const FORBIDDEN_FONTS = /\b(?:Inter|Roboto|Arial|Open_Sans|Open Sans|Space_Grotesk|Space Grotesk)\b/;

function walk(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (/\.(ts|tsx|css|mjs|js)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const violations = [];
const files = walk(SRC_DIR);

for (const file of files) {
  const rel = path.relative(process.cwd(), file);
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split("\n");

  lines.forEach((line, idx) => {
    const lineNo = idx + 1;

    if (EMOJI_REGEX.test(line)) {
      violations.push(`${rel}:${lineNo} contains an emoji character`);
    }

    const twMatches = line.match(FORBIDDEN_TAILWIND_PALETTE);
    if (twMatches) {
      violations.push(`${rel}:${lineNo} uses forbidden Tailwind default palette class: ${twMatches.join(", ")}`);
    }

    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.regex.test(line)) {
        violations.push(`${rel}:${lineNo} matches forbidden pattern (${pat.name})`);
      }
      pat.regex.lastIndex = 0;
    }

    if ((rel.includes("layout.tsx") || rel.includes("globals.css") || rel.includes("font")) && FORBIDDEN_FONTS.test(line)) {
      violations.push(`${rel}:${lineNo} references a forbidden font`);
    }

    const importMatch = line.match(/from\s+["']([^"']+)["']/);
    if (importMatch) {
      const spec = importMatch[1];
      if (!spec.startsWith(".") && !spec.startsWith("@/") && !spec.startsWith("node:")) {
        const rootPkg = spec.startsWith("@")
          ? spec.split("/").slice(0, 2).join("/")
          : spec.split("/")[0];
        if (!ALLOWED_EXTERNAL_PACKAGES.has(rootPkg)) {
          violations.push(`${rel}:${lineNo} imports unauthorized package "${spec}"`);
        }
      }
    }
  });
}

if (violations.length > 0) {
  console.error("Slop check failed with violations:");
  for (const v of violations) {
    console.error("  -", v);
  }
  process.exit(1);
}

console.log(`check-slop passed (${files.length} files scanned in src/).`);
