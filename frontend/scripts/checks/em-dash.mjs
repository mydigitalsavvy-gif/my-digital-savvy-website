// Regression check: no em dash (U+2014) in user-visible frontend copy.
//
//   pnpm check:em-dash
//
// Scans app/, components/, lib/, content/ and types/ for the literal "—"
// character and fails if any is found outside a comment. Comments are
// recognised with a simple single-pass scanner (tracks // and /* */ state
// per line) rather than a full parser, so it can be fooled by a "//" or
// "/*" that appears inside a string literal, acceptable for a lightweight
// guard: a false negative there is rare and a human review of new copy
// still catches it. Dynamic WordPress content is handled separately at
// render time by normalizeEmDash() in lib/wordpress/html-blocks.ts, not by
// this script (it only sees source files).
//
// The only exceptions are the exact approved strings in APPROVED_EXCEPTIONS
// below.
//
// Exits 1 and prints every offending file:line (and any stale exception)
// if any are found.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const SCAN_DIRS = ["app", "components", "lib", "content", "types"];
const EXTENSIONS = new Set([".ts", ".tsx"]);
const DASH = "—";

// ── Approved exceptions ────────────────────────────────────────────────
// Exact CMS strings that keep their em dash by explicit approval (19 Nov
// 2026). The services overview copy in content/services-overview.ts is
// verbatim from the CMS page /best-digital-marketing-services-in-nagpur/,
// whose punctuation is authoritative for that copy. The exception is kept
// as narrow as possible:
//   * each list applies only to the one file it is keyed by;
//   * a string is exempt only as a complete "..." literal, character for
//     character, so an edited, extended or concatenated string is checked
//     normally;
//   * any other em dash in that file, or in any other file, still fails;
//   * each approved string must appear in its file's code exactly once, so
//     a stale entry (CMS copy changed, string moved or removed) fails too.
// Add nothing here without the same explicit approval.
const APPROVED_EXCEPTIONS = {
  "content/services-overview.ts": [
    "Make your brand visible where it matters most — on Google!",
    "Our SEO strategies are designed to improve rankings, drive organic traffic, and boost conversions. From on-page optimization to backlinks and technical SEO — we ensure your website dominates the search results.",
    "We enhance your online presence across all social platforms — from optimizing bios and hashtags to increasing engagement and reach organically.",
    "Your story deserves attention — we make it trend.",
    "From reels and ads to corporate videos — we edit, color-grade, and enhance your videos to match your brand’s personality and audience expectations.",
    "We develop fast, responsive, and SEO-friendly websites tailored to your business goals. Whether it’s a landing page or a full-scale eCommerce site — we make your digital presence look and perform at its best.",
    "From concept to code — we make it pixel-perfect.",
    "We optimize titles, tags, thumbnails, and metadata — helping your videos reach a wider audience and rank higher in search. Our strategies are designed to grow views, engagement, and subscribers organically.",
    "We optimize your Google Business Profile for maximum local visibility — managing reviews, posts, and keywords to bring your brand to the top of local search results.",
  ],
};

/** An approved string as the complete double-quoted literal it must be. */
const literal = (s) => `"${s}"`;

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      out.push(full);
    }
  }
}

/** Splits a line into { code, comment } at the first unquoted "//". Good enough for this guard, see header note. */
function splitLineComment(line) {
  let inString = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inString) {
      if (ch === "\\") i++;
      else if (ch === inString) inString = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inString = ch;
      continue;
    }
    if (ch === "/" && line[i + 1] === "/") {
      return { code: line.slice(0, i), comment: line.slice(i) };
    }
  }
  return { code: line, comment: "" };
}

/**
 * Offending lines in one file, plus how often each of the file's approved
 * strings was found (as a whole literal, in code) and exempted.
 */
function scanFile(file, approved) {
  const uses = new Map(approved.map((s) => [s, 0]));
  const text = fs.readFileSync(file, "utf8");
  if (!text.includes(DASH)) return { offenses: [], uses };
  const lines = text.split("\n");
  const offenses = [];
  let inBlockComment = false;
  lines.forEach((rawLine, i) => {
    let line = rawLine;
    if (inBlockComment) {
      const end = line.indexOf("*/");
      if (end === -1) return; // whole line is inside the block comment
      line = line.slice(end + 2);
      inBlockComment = false;
    }
    const { code, comment } = splitLineComment(line);
    let codeOnly = code;
    // Strip any /* ... */ block comment(s) that start and end within this line's code portion.
    let blockStart;
    while ((blockStart = codeOnly.indexOf("/*")) !== -1) {
      const blockEnd = codeOnly.indexOf("*/", blockStart + 2);
      if (blockEnd === -1) {
        codeOnly = codeOnly.slice(0, blockStart);
        inBlockComment = true;
        break;
      }
      codeOnly = codeOnly.slice(0, blockStart) + codeOnly.slice(blockEnd + 2);
    }
    // Set aside this file's approved literals; whatever dash is left fails.
    for (const s of approved) {
      const parts = codeOnly.split(literal(s));
      if (parts.length > 1) {
        uses.set(s, uses.get(s) + parts.length - 1);
        codeOnly = parts.join('""');
      }
    }
    if (codeOnly.includes(DASH)) {
      offenses.push({ line: i + 1, text: rawLine.trim() });
    }
    void comment; // intentionally not checked: comments are out of scope
  });
  return { offenses, uses };
}

const files = [];
for (const dir of SCAN_DIRS) {
  const full = path.join(ROOT, dir);
  if (fs.existsSync(full)) walk(full, files);
}

let total = 0;
let exempted = 0;
const failing = [];
const stale = [];
const scannedExceptionFiles = new Set();
for (const file of files) {
  const rel = path.relative(ROOT, file).split(path.sep).join("/");
  const approved = APPROVED_EXCEPTIONS[rel] ?? [];
  if (approved.length) scannedExceptionFiles.add(rel);
  const { offenses, uses } = scanFile(file, approved);
  if (offenses.length) {
    failing.push({ file: rel, offenses });
    total += offenses.length;
  }
  for (const [s, count] of uses) {
    if (count === 1) exempted++;
    else stale.push({ file: rel, count, text: s });
  }
}
// An exception whose file is gone (moved or deleted) is stale as well.
for (const [rel, strings] of Object.entries(APPROVED_EXCEPTIONS)) {
  if (scannedExceptionFiles.has(rel)) continue;
  for (const s of strings) stale.push({ file: rel, count: 0, text: s });
}

if (total === 0 && stale.length === 0) {
  console.log(
    `em dash check: 0 occurrences across ${files.length} files (${exempted} approved CMS string(s) exempted, see APPROVED_EXCEPTIONS)`
  );
  process.exitCode = 0;
} else {
  if (total) {
    console.log(
      `em dash check: ${total} occurrence(s) found outside comments\n`
    );
    for (const { file, offenses } of failing) {
      for (const o of offenses) {
        console.log(`  ${file}:${o.line}  ${o.text}`);
      }
    }
    console.log(
      "\nReplace the dash with punctuation that fits the sentence (comma, colon, period, parentheses, or a hyphen for a title separator). Do not blindly swap every instance for the same character."
    );
  }
  if (stale.length) {
    console.log(
      `\nem dash check: ${stale.length} approved exception(s) not found exactly once as a complete string literal in their file\n`
    );
    for (const s of stale) {
      console.log(`  ${s.file}  (found ${s.count}x)  "${s.text}"`);
    }
    console.log(
      "\nAn approved string was edited, moved, duplicated or removed. Restore the exact CMS string, or update APPROVED_EXCEPTIONS in scripts/checks/em-dash.mjs (with approval) to match the new CMS copy."
    );
  }
  process.exitCode = 1;
}
