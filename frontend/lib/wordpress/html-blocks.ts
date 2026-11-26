/* Pure parser (no server-only guard): also used by scripts/migration. */
import { parse, NodeType, type HTMLElement, type Node } from "node-html-parser";
import type {
  CardItem,
  ContentBlock,
  Faq,
  ImageAsset,
  Inline,
} from "@/types/content";
import { toInternalPath } from "@/lib/site";

/**
 * WordPress/Elementor HTML → typed content blocks.
 *
 * This is an adapter, not a renderer: it keeps the editorial content
 * (headings, paragraphs, lists, images, tab/accordion text) and discards
 * every Elementor wrapper, class, inline style, script and interactive
 * widget. Components render the resulting blocks with the MDS design
 * system, so no CMS markup or styling ever reaches the page.
 *
 * Phase 6 replaces most of this with structured fields; until then it is
 * what keeps the existing ranking text on the existing URLs.
 */

/** Widgets with no editorial content, or with claims we can't verify (counters). */
const DROP_SELECTORS = [
  "script",
  "style",
  "noscript",
  "template",
  "svg",
  "form",
  "iframe",
  "input",
  "select",
  "textarea",
  "dotlottie-wc",
  ".elementor-widget-counter",
  ".elementor-widget-button",
  ".elementor-widget-wpr-dual-button",
  ".elementor-widget-social-icons",
  ".elementor-widget-spacer",
  ".elementor-widget-divider",
  ".elementor-widget-shortcode",
  ".elementor-widget-form",
  ".screen-reader-text",
  // Custom-HTML widgets are KEPT (two location pages hold real copy in
  // them); only document-level chrome they embed is removed.
  "head",
  "title",
  "meta",
  "link",
];

const HEADING: Record<string, 2 | 3 | 4> = {
  h1: 2,
  h2: 2,
  h3: 3,
  h4: 4,
  h5: 4,
  h6: 4,
};

export interface ParsedContent {
  blocks: ContentBlock[];
  faqs: Faq[];
}

export interface ParseOptions {
  /**
   * Blog articles: keep the author's layout where it carries meaning. An
   * Elementor row with an image in one column and text in the other
   * becomes a "media" block, and tables stay tables. Off everywhere else,
   * so other pages convert exactly as before.
   */
  editorial?: boolean;
}

export function htmlToBlocks(
  html: string | null | undefined,
  options: ParseOptions = {}
): ParsedContent {
  if (!html || !html.trim()) return { blocks: [], faqs: [] };
  const root = parse(html, {
    comment: false,
    blockTextElements: {
      script: false,
      style: false,
      noscript: false,
      pre: true,
    },
  });
  root.querySelectorAll(DROP_SELECTORS.join(",")).forEach((el) => el.remove());

  const faqs: Faq[] = [];
  const blocks: ContentBlock[] = [];
  walk(root, blocks, faqs, options);
  return { blocks: tidy(blocks), faqs };
}

/* ── block walker ────────────────────────────────────────────────── */

const INLINE_TAGS = new Set([
  "a",
  "strong",
  "b",
  "em",
  "i",
  "span",
  "br",
  "small",
  "u",
  "mark",
  "code",
  "sup",
  "sub",
]);
const BLOCK_INSIDE =
  "h1,h2,h3,h4,h5,h6,p,div,article,section,ul,ol,li,img,figure,table,blockquote";

/** Text or an inline element with no block content inside it. */
function isInlineRunNode(n: Node): boolean {
  if (n.nodeType === NodeType.TEXT_NODE) return true;
  if (n.nodeType !== NodeType.ELEMENT_NODE) return false;
  const el = n as HTMLElement;
  return (
    INLINE_TAGS.has(el.rawTagName?.toLowerCase() ?? "") &&
    !el.querySelector(BLOCK_INSIDE)
  );
}

/**
 * The columns of an Elementor row: flexbox child containers (boxed or full
 * width) or legacy section columns. Null unless the row holds nothing but
 * columns, so no content outside them can be skipped. In this content
 * every container with two or more child containers is laid out as a row
 * (verified against each post's Elementor CSS).
 */
function rowColumns(el: HTMLElement): HTMLElement[] | null {
  const cls = el.getAttribute("class") ?? "";
  let holder: HTMLElement | null = null;
  if (/(^|\s)e-con(\s|$)/.test(cls)) {
    holder = el.querySelector(":scope > .e-con-inner") ?? el;
  } else if (/(^|\s)elementor-section(\s|$)/.test(cls)) {
    holder = el.querySelector(":scope > .elementor-container");
  }
  if (!holder) return null;
  const kids = holder.childNodes.filter(
    (n) => n.nodeType === NodeType.ELEMENT_NODE || n.text.trim()
  ) as HTMLElement[];
  const isColumn = (k: HTMLElement) =>
    k.nodeType === NodeType.ELEMENT_NODE &&
    /(^|\s)(e-con|elementor-column)(\s|$)/.test(k.getAttribute("class") ?? "");
  return kids.length >= 2 && kids.every(isColumn) ? kids : null;
}

/**
 * An Elementor row as a media block: exactly two columns with content, one
 * holding a single image (optionally under headings), the other holding
 * text and no image. Anything else returns the columns' blocks in order,
 * exactly as the plain walk would.
 */
function rowToBlocks(
  columns: HTMLElement[],
  faqs: Faq[],
  opts: ParseOptions
): ContentBlock[] {
  const parsed = columns.map((c) => {
    const blocks: ContentBlock[] = [];
    walk(c, blocks, faqs, opts);
    return blocks;
  });
  const flat = parsed.flat();
  const filled = parsed
    .map((blocks, i) => ({ blocks, i }))
    .filter((c) => c.blocks.length);
  if (filled.length !== 2) return flat;
  const isImageColumn = (bs: ContentBlock[]) =>
    bs.filter((b) => b.type === "image").length === 1 &&
    bs.every((b) => b.type === "image" || b.type === "heading") &&
    bs[bs.length - 1].type === "image";
  const img = filled.find((c) => isImageColumn(c.blocks));
  const text = filled.find((c) => c !== img);
  if (
    !img ||
    !text ||
    text.blocks.some((b) => b.type === "image" || b.type === "media") ||
    !text.blocks.some((b) => b.type === "paragraph" || b.type === "list")
  )
    return flat;
  const image = img.blocks[img.blocks.length - 1];
  if (image.type !== "image") return flat;
  return [
    {
      type: "media",
      lead: tidy(img.blocks.slice(0, -1)),
      image: image.image,
      caption: image.caption,
      imageSide: img.i < text.i ? "start" : "end",
      content: tidy(text.blocks),
    },
  ];
}

function tableToBlock(el: HTMLElement): ContentBlock | null {
  const rows = el.querySelectorAll("tr");
  if (!rows.length) return null;
  const cells = (tr: HTMLElement) =>
    tr.querySelectorAll(":scope > th, :scope > td").map((c) => inlines(c));
  const headRow =
    el.querySelector("thead tr") ??
    (rows[0].querySelectorAll(":scope > td").length === 0 ? rows[0] : null);
  const body = rows.filter((r) => r !== headRow).map(cells);
  if (!body.length && !headRow) return null;
  return {
    type: "table",
    head: headRow ? cells(headRow) : null,
    rows: body,
  };
}

function walk(
  node: HTMLElement,
  out: ContentBlock[],
  faqs: Faq[],
  opts: ParseOptions = {}
) {
  // Loose text and inline elements directly inside a block (common in
  // custom-HTML sections) form one paragraph, keeping links and emphasis.
  let run: Node[] = [];
  const flush = () => {
    if (!run.length) return;
    const content = inlineRun(run);
    run = [];
    if (hasText(content)) out.push({ type: "paragraph", content });
  };

  for (const child of node.childNodes) {
    if (isInlineRunNode(child)) {
      run.push(child);
      continue;
    }
    flush();
    if (child.nodeType !== NodeType.ELEMENT_NODE) continue;
    const el = child as HTMLElement;
    const tag = el.rawTagName?.toLowerCase() ?? "";
    const cls = el.getAttribute("class") ?? "";

    // Blog articles: an Elementor row keeps an image beside its text.
    if (opts.editorial) {
      const columns = rowColumns(el);
      if (columns) {
        out.push(...rowToBlocks(columns, faqs, opts));
        continue;
      }
    }

    // Elementor image-box / icon-box → feature cards; consecutive boxes form one group
    if (
      cls.includes("elementor-widget-image-box") ||
      cls.includes("elementor-widget-icon-box")
    ) {
      const card = boxToCard(el);
      if (card) {
        const prev = out[out.length - 1];
        if (prev?.type === "cards") prev.items.push(card);
        else out.push({ type: "cards", items: [card] });
      }
      continue;
    }

    // Elementor nested tabs → ordered steps (titles + panel content)
    if (
      cls.includes("elementor-widget-n-tabs") ||
      cls.includes("elementor-widget-tabs")
    ) {
      const steps = tabsToSteps(el);
      if (steps.length) out.push({ type: "steps", items: steps });
      continue;
    }
    // Accordions / toggles / <details> / Yoast FAQ blocks → FAQs
    if (
      cls.includes("elementor-widget-n-accordion") ||
      cls.includes("elementor-widget-accordion") ||
      cls.includes("elementor-widget-toggle") ||
      cls.includes("e-n-accordion") ||
      cls.includes("wp-block-yoast-faq-block") ||
      cls.includes("schema-faq") ||
      tag === "details"
    ) {
      faqs.push(...accordionToFaqs(el));
      continue;
    }

    // Standalone buttons are CTAs/UI chrome (tab titles are read above).
    if (tag === "button") continue;

    // An <a> wrapping block content (linked cards in custom-HTML sections):
    // keep the blocks and carry the link on their first heading/paragraph.
    if (
      tag === "a" &&
      el.querySelector("h1,h2,h3,h4,h5,h6,p,div,article,ul,ol,img")
    ) {
      const inner: ContentBlock[] = [];
      walk(el, inner, faqs, opts);
      const link = resolveLink(el.getAttribute("href"));
      const target = inner.find(
        (b) => b.type === "heading" || b.type === "paragraph"
      );
      if (
        link &&
        target &&
        (target.type === "heading" || target.type === "paragraph")
      ) {
        target.content = [{ type: "link", ...link, children: target.content }];
      }
      out.push(...inner);
      continue;
    }

    if (tag in HEADING) {
      const headingText = collapse(el.text);
      const isFaqHeading =
        /^faqs?(\s*:.*)?$/i.test(headingText) ||
        /^frequently\s+asked\s+questions?(\s*:.*)?$/i.test(headingText);
      if (isFaqHeading) {
        // Standalone FAQ heading: genuine questions are handled by <Faqs>,
        // while empty/orphan CMS headings without content are dropped.
        continue;
      }
      const content = inlines(el);
      if (hasText(content))
        out.push({
          type: "heading",
          level: HEADING[tag],
          content,
          ...(tag === "h1" ? { fromH1: true } : {}),
        });
      continue;
    }
    if (tag === "p") {
      const imgs = el.querySelectorAll("img");
      imgs.forEach((img) => {
        const image = toImage(img);
        if (image) out.push({ type: "image", image, caption: null });
      });
      const content = inlines(el);
      if (hasText(content)) out.push({ type: "paragraph", content });
      continue;
    }
    // An <ol> whose every item opens with a heading is an ordered process:
    // how structured fields store steps (html-serialize.ts stepsToHtml).
    if (tag === "ol") {
      const steps = headedListToSteps(el);
      if (steps) {
        out.push({ type: "steps", items: steps });
        continue;
      }
    }
    if (tag === "ul" || tag === "ol") {
      const items = el
        .querySelectorAll(":scope > li")
        .map((li) => inlines(li))
        .filter(hasText);
      if (items.length)
        out.push({ type: "list", ordered: tag === "ol", items });
      continue;
    }
    if (tag === "img") {
      const image = toImage(el);
      if (image) out.push({ type: "image", image, caption: null });
      continue;
    }
    if (tag === "figure") {
      const img = el.querySelector("img");
      const image = img ? toImage(img) : null;
      const cap = el.querySelector("figcaption");
      if (image)
        out.push({ type: "image", image, caption: cap ? inlines(cap) : null });
      continue;
    }
    if (tag === "blockquote") {
      const content = inlines(el);
      if (hasText(content)) out.push({ type: "quote", content });
      continue;
    }
    if (tag === "table") {
      if (opts.editorial) {
        const table = tableToBlock(el);
        if (table) out.push(table);
        continue;
      }
      // Tables flatten to one paragraph per row; rare in this content.
      el.querySelectorAll("tr").forEach((tr) => {
        const text = collapse(
          tr
            .querySelectorAll("th,td")
            .map((c) => c.text)
            .join(" · ")
        );
        if (text)
          out.push({ type: "paragraph", content: [{ type: "text", text }] });
      });
      continue;
    }
    // Elementor icon lists render as <ul>, handled above. Anything else is a wrapper.
    walk(el, out, faqs, opts);
  }
  flush();
}

/** Safe link target: internal URLs become site paths; anything else must be http(s)/mailto/tel. */
function resolveLink(
  raw: string | undefined | null
): { href: string; external: boolean } | null {
  const value = (raw ?? "").trim();
  if (!value || value.startsWith("#") || /^javascript:/i.test(value))
    return null;
  const internal = toInternalPath(value);
  const href = internal ?? value;
  if (!/^(https?:|mailto:|tel:|\/)/i.test(href)) return null;
  return { href, external: internal === null && /^https?:/i.test(href) };
}

function boxToCard(el: HTMLElement): CardItem | null {
  const titleEl =
    el.querySelector(".elementor-image-box-title, .elementor-icon-box-title") ??
    el.querySelector("h1, h2, h3, h4, h5, h6");
  const title = collapse(titleEl?.text ?? "");
  const descEl = el.querySelector(
    ".elementor-image-box-description, .elementor-icon-box-description"
  );
  const body = descEl ? inlines(descEl) : [];
  const img = el.querySelector("img");
  const image = img ? toImage(img) : null;
  if (!title && !hasText(body)) return null;
  return { title, body, image };
}

function tabsToSteps(
  el: HTMLElement
): { title: string; body: ContentBlock[] }[] {
  const titles = el
    .querySelectorAll(".e-n-tab-title, .elementor-tab-title, [role=tab]")
    .map((t) => collapse(t.text))
    .filter(Boolean);
  let panels = el.querySelectorAll(".e-n-tabs-content > *");
  if (!panels.length)
    panels = el.querySelectorAll(".elementor-tab-content, [role=tabpanel]");
  return titles.map((title, i) => {
    const body: ContentBlock[] = [];
    if (panels[i]) walk(panels[i], body, []);
    return { title, body: tidy(body) };
  });
}

/** <ol><li><h3>Title</h3>…</li></ol> → steps; null unless EVERY item opens with a heading. */
function headedListToSteps(
  el: HTMLElement
): { title: string; body: ContentBlock[] }[] | null {
  const items = el.querySelectorAll(":scope > li");
  if (!items.length) return null;
  const steps: { title: string; body: ContentBlock[] }[] = [];
  for (const li of items) {
    const first = li.childNodes.find(
      (n) => n.nodeType === NodeType.ELEMENT_NODE || collapse(n.text)
    );
    const tag =
      first?.nodeType === NodeType.ELEMENT_NODE
        ? ((first as HTMLElement).rawTagName?.toLowerCase() ?? "")
        : "";
    if (!first || !(tag in HEADING)) return null;
    const body: ContentBlock[] = [];
    walk(li, body, []);
    if (body[0]?.type === "heading") body.shift();
    steps.push({ title: collapse(first.text), body: tidy(body) });
  }
  return steps;
}

function accordionToFaqs(el: HTMLElement): Faq[] {
  const isDetails = el.rawTagName?.toLowerCase() === "details";
  const details = isDetails ? [el] : el.querySelectorAll("details");
  if (details.length) {
    return details
      .map((d) => {
        const summary = d.querySelector("summary");
        const question = collapse(summary?.text ?? "");
        summary?.remove();
        const answer: ContentBlock[] = [];
        walk(d, answer, []);
        return { question, answer: tidy(answer) };
      })
      .filter((f) => f.question && f.answer.length);
  }

  // Elementor nested accordion items (Elementor 3.15+)
  const nested = el.querySelectorAll(".e-n-accordion-item");
  if (nested.length) {
    return nested
      .map((item) => {
        const titleEl = item.querySelector(
          ".e-n-accordion-item-title, .e-n-accordion-item-title-text, summary"
        );
        const question = collapse(titleEl?.text ?? "");
        titleEl?.remove();
        const contentEl =
          item.querySelector(
            ".e-n-accordion-item-content, .e-con, .e-con-inner"
          ) ?? item;
        const answer: ContentBlock[] = [];
        walk(contentEl, answer, []);
        return { question, answer: tidy(answer) };
      })
      .filter((f) => f.question && f.answer.length);
  }

  // Yoast / Gutenberg FAQ blocks
  const schemaFaqs = el.querySelectorAll(".schema-faq-section");
  if (schemaFaqs.length) {
    return schemaFaqs
      .map((sec) => {
        const qEl = sec.querySelector(".schema-faq-question");
        const aEl = sec.querySelector(".schema-faq-answer");
        const question = collapse(qEl?.text ?? "");
        const answer: ContentBlock[] = [];
        if (aEl) walk(aEl, answer, []);
        return { question, answer: tidy(answer) };
      })
      .filter((f) => f.question && f.answer.length);
  }

  const titles = el.querySelectorAll(
    ".elementor-tab-title, .elementor-toggle-title"
  );
  const contents = el.querySelectorAll(".elementor-tab-content");
  return titles
    .map((t, i) => {
      const answer: ContentBlock[] = [];
      if (contents[i]) walk(contents[i], answer, []);
      return { question: collapse(t.text), answer: tidy(answer) };
    })
    .filter((f) => f.question && f.answer.length);
}

/* ── inline conversion ───────────────────────────────────────────── */

/**
 * The text nodes that open and close each line of a paragraph (lines are
 * split by <br>). A dash there joins nothing, so it is dropped rather than
 * turned into a comma; see normalizeEmDashFragment().
 */
interface TextEdges {
  starts: Set<Node>;
  ends: Set<Node>;
}

function inlines(el: HTMLElement): Inline[] {
  return inlineRun(el.childNodes);
}

/** One paragraph's worth of nodes (a block's children, or a loose run) → inlines. */
function inlineRun(nodes: Node[]): Inline[] {
  const edges = textEdges(nodes);
  return trimInlines(
    mergeText(nodes.flatMap((node) => inlineNode(node, edges)))
  );
}

function textEdges(nodes: Node[]): TextEdges {
  const starts = new Set<Node>();
  const ends = new Set<Node>();
  let last: Node | null = null; // last text node on the current line
  const visit = (n: Node) => {
    if (n.nodeType === NodeType.TEXT_NODE) {
      if (!n.text.trim()) return;
      if (!last) starts.add(n);
      last = n;
      return;
    }
    if (n.nodeType !== NodeType.ELEMENT_NODE) return;
    const tag = (n as HTMLElement).rawTagName?.toLowerCase();
    if (tag === "br") {
      if (last) ends.add(last);
      last = null;
    } else if (tag !== "button") {
      n.childNodes.forEach(visit);
    }
  };
  nodes.forEach(visit);
  if (last) ends.add(last);
  return { starts, ends };
}

function inlineNode(node: Node, edges: TextEdges): Inline[] {
  if (node.nodeType === NodeType.TEXT_NODE) {
    let text = node.text.replace(/\s+/g, " ");
    // A dash that opens or closes a line joins nothing: drop it.
    if (edges.starts.has(node)) text = text.replace(LEADING_EM_DASH, "");
    if (edges.ends.has(node)) text = text.replace(TRAILING_EM_DASH, "");
    text = normalizeEmDashFragment(text);
    return text ? [{ type: "text", text }] : [];
  }
  if (node.nodeType !== NodeType.ELEMENT_NODE) return [];
  const el = node as HTMLElement;
  const tag = el.rawTagName?.toLowerCase() ?? "";
  const children = () =>
    mergeText(el.childNodes.flatMap((child) => inlineNode(child, edges)));
  switch (tag) {
    case "br":
      return [{ type: "break" }];
    case "strong":
    case "b":
      return wrap("strong", children());
    case "em":
    case "i":
      return wrap("em", children());
    case "a": {
      const kids = children();
      const link = resolveLink(el.getAttribute("href"));
      return link ? [{ type: "link", ...link, children: kids }] : kids;
    }
    case "button":
      return [];
    case "img":
      return []; // images inside inline context are lifted to image blocks by the walker
    default:
      return children();
  }
}

function wrap(type: "strong" | "em", children: Inline[]): Inline[] {
  if (!hasText(children)) return children;
  return [{ type, children }];
}

function mergeText(items: Inline[]): Inline[] {
  const out: Inline[] = [];
  for (const it of items) {
    const prev = out[out.length - 1];
    if (it.type === "text" && prev?.type === "text")
      prev.text = (prev.text + it.text).replace(/\s+/g, " ");
    else out.push(it.type === "text" ? { ...it } : it);
  }
  return out;
}

function trimInlines(items: Inline[]): Inline[] {
  const copy = [...items];
  while (copy[0]?.type === "break") copy.shift();
  while (copy[copy.length - 1]?.type === "break") copy.pop();
  if (copy[0]?.type === "text")
    copy[0] = { type: "text", text: copy[0].text.replace(/^\s+/, "") };
  const last = copy[copy.length - 1];
  if (last?.type === "text")
    copy[copy.length - 1] = {
      type: "text",
      text: last.text.replace(/\s+$/, ""),
    };
  return copy.filter((i) => i.type !== "text" || i.text !== "");
}

/* ── helpers ─────────────────────────────────────────────────────── */

function toImage(img: HTMLElement): ImageAsset | null {
  const src = img.getAttribute("src") ?? "";
  if (!src || src.startsWith("data:")) return null;
  // Prefer the largest srcset candidate (WordPress serves "large" as src).
  let best = src;
  let bestW = 0;
  for (const part of (img.getAttribute("srcset") ?? "").split(",")) {
    const [url, w] = part.trim().split(/\s+/);
    const width = parseInt(w ?? "", 10);
    if (url && width > bestW) {
      best = url;
      bestW = width;
    }
  }
  const w = parseInt(img.getAttribute("width") ?? "", 10);
  const h = parseInt(img.getAttribute("height") ?? "", 10);
  // Keep the declared aspect ratio, scaled to the chosen source width.
  const width = bestW || (Number.isFinite(w) ? w : null);
  const height =
    Number.isFinite(w) && Number.isFinite(h) && width
      ? Math.round((h / w) * width)
      : null;
  return {
    url: best,
    alt: collapse(img.getAttribute("alt") ?? ""),
    width,
    height,
  };
}

export function inlineText(items: Inline[]): string {
  return items
    .map((i) =>
      i.type === "text"
        ? i.text
        : i.type === "break"
          ? " "
          : "children" in i
            ? inlineText(i.children)
            : ""
    )
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

function hasText(items: Inline[]): boolean {
  return inlineText(items).length > 0;
}

function collapse(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

/**
 * Site-wide rule: no em dash (U+2014) in rendered copy. Editors can't be
 * asked to retype every WordPress field, so CMS text gets one safe,
 * automatic rewrite instead of the hand-picked punctuation used for the
 * app's own static copy. A dash almost always joins two related clauses,
 * so a comma is the one substitution that reads naturally in the common
 * case without ever being wrong enough to garble meaning; it's applied
 * here (after HTML has already been reduced to plain text) rather than
 * with a blind regex over raw HTML, so it can never touch a tag,
 * attribute, href or image URL. Whole strings (every WP title, Yoast
 * field, excerpt) go through normalizeEmDash() via htmlToText(); body
 * paragraphs go through normalizeEmDashFragment(), one text node at a
 * time, via inlineNode().
 *
 * Built from its char code rather than the literal glyph so this file
 * itself doesn't trip the sitewide em-dash guard (scripts/checks/em-dash.mjs).
 */
const EM_DASH = String.fromCharCode(8212);
const EM_DASH_RUN = new RegExp(`\\s*${EM_DASH}\\s*`, "g");
const LEADING_EM_DASH = new RegExp(`^\\s*${EM_DASH}\\s*`);
const TRAILING_EM_DASH = new RegExp(`\\s*${EM_DASH}\\s*$`);

/** The em-dash rule for a complete string: a title, a Yoast field, an excerpt. */
export function normalizeEmDash(text: string): string {
  if (!text.includes(EM_DASH)) return text;
  return text
    .replace(EM_DASH_RUN, ", ")
    .replace(/,\s*,/g, ",")
    .replace(/^,\s*|,\s*$/g, "")
    .trim();
}

/**
 * The same rule for one text node inside a paragraph: a fragment of a
 * sentence that sits between inline elements (<strong>, <a>, <em>...).
 * Its edges are left as written. The space before a link or after bold
 * text belongs to the sentence, and a dash at a fragment's edge sits
 * between it and the neighbouring element, so that comma stays too.
 * (Trimming fragments like whole strings glued words together: bold
 * "My Digital Savvy" followed by " [em dash] Indore's" rendered as
 * "My Digital SavvyIndore's".) Only a dash at the very start or end of a
 * line (the block's edges, or either side of a <br>) is dropped, in
 * inlineNode(), exactly as the whole-string rule drops one.
 */
function normalizeEmDashFragment(text: string): string {
  if (!text.includes(EM_DASH)) return text;
  return text.replace(EM_DASH_RUN, ", ").replace(/,\s*,/g, ",");
}

/** Drop empty blocks and exact consecutive duplicates (Elementor repeats mobile/desktop copies). */
function tidy(blocks: ContentBlock[]): ContentBlock[] {
  const out: ContentBlock[] = [];
  let prevKey = "";
  for (const b of blocks) {
    const key = JSON.stringify(b);
    if (key === prevKey) continue;
    if (b.type === "paragraph" && !hasText(b.content)) continue;
    out.push(b);
    prevKey = key;
  }
  return out;
}

/** Plain text of rendered HTML (titles, excerpts). Entities decoded, tags stripped. */
export function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  return normalizeEmDash(collapse(parse(html).text));
}
