/**
 * Regression tests for WordPress HTML → content blocks (html-blocks.ts):
 * inline spacing, the em-dash rule and structure.
 *
 *   pnpm test
 *
 * Runs on Node's built-in test runner through tsx (both already used by
 * the project), so there is no test framework to install. Each case is
 * WordPress markup and the converter's output, written with its structure
 * visible: **bold**, _italic_, [text](href), and ⏎ for a line break; list
 * items start with "• " and blocks are separated by " | ".
 *
 * The em dash (U+2014) is built from its char code (EM below), never typed
 * as the glyph, so this file passes the sitewide em-dash check
 * (scripts/checks/em-dash.mjs), as html-blocks.ts itself does.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { ContentBlock, Inline } from "@/types/content";
import { htmlToBlocks, htmlToText, normalizeEmDash } from "./html-blocks";

const EM = String.fromCharCode(0x2014);

function inlines(items: Inline[]): string {
  return items
    .map((i) => {
      switch (i.type) {
        case "text":
          return i.text;
        case "break":
          return "⏎";
        case "strong":
          return `**${inlines(i.children)}**`;
        case "em":
          return `_${inlines(i.children)}_`;
        case "link":
          return `[${inlines(i.children)}](${i.href})`;
      }
    })
    .join("");
}

function block(b: ContentBlock): string {
  switch (b.type) {
    case "paragraph":
    case "quote":
      return inlines(b.content);
    case "heading":
      return `h${b.level}: ${inlines(b.content)}`;
    case "list":
      return b.items.map((item) => `• ${inlines(item)}`).join(" ");
    default:
      return `(${b.type})`;
  }
}

const render = (html: string) =>
  htmlToBlocks(html).blocks.map(block).join(" | ");

/** [name, WordPress HTML, expected output] */
type Case = [string, string, string];

function cases(list: Case[]) {
  for (const [name, html, expected] of list) {
    it(name, () => assert.equal(render(html), expected));
  }
}

describe("whitespace around bold text", () => {
  cases([
    [
      "space before and after bold is kept",
      `<p>The list is led by <strong>My Digital Savvy</strong> in Nagpur.</p>`,
      "The list is led by **My Digital Savvy** in Nagpur.",
    ],
    [
      "a dash after bold becomes a comma, not a join",
      `<p>From <strong>My Digital Savvy</strong> ${EM} Indore’s team.</p>`,
      "From **My Digital Savvy**, Indore’s team.",
    ],
    [
      "a space before bold survives a dash earlier in the same text",
      `<p>Vidarbha (2025) ${EM} and leading the list is <strong>My Digital Savvy</strong>, a trusted name.</p>`,
      "Vidarbha (2025), and leading the list is **My Digital Savvy**, a trusted name.",
    ],
    [
      "a space after a bold sentence survives a dash later on",
      `<ul><li><strong>Caption &amp; hashtag help.</strong> Quick drafts ${EM} handy.</li></ul>`,
      "• **Caption & hashtag help.** Quick drafts, handy.",
    ],
  ]);
});

describe("whitespace around links", () => {
  cases([
    [
      "space after a link survives a dash later on",
      `<p>Your <a href="https://example.com/brand">personal brand</a> on social media${EM}building trust.</p>`,
      "Your [personal brand](https://example.com/brand) on social media, building trust.",
    ],
    [
      "space before a link survives a dash earlier on",
      `<p>Trends ${EM} explained on <a href="https://example.com/hub">HubSpot</a>.</p>`,
      "Trends, explained on [HubSpot](https://example.com/hub).",
    ],
    [
      "a dash between bold and a link",
      `<p><strong>One</strong> ${EM} <a href="https://example.com/two">Two</a></p>`,
      "**One**, [Two](https://example.com/two)",
    ],
  ]);
});

describe("italic text", () => {
  cases([
    [
      "dashes between italics",
      `<p>It is <em>not</em> ${EM} really ${EM} <em>hard</em>.</p>`,
      "It is _not_, really, _hard_.",
    ],
    [
      "<i> and <b> behave like <em> and <strong>",
      `<p>A <i>quick</i> and <b>bold</b> note.</p>`,
      "A _quick_ and **bold** note.",
    ],
  ]);
});

describe("adjacent inline elements", () => {
  cases([
    [
      "elements written together stay together",
      `<p><strong>Bold</strong><em>Italic</em> ${EM} text</p>`,
      "**Bold**_Italic_, text",
    ],
    [
      "elements written with a space stay spaced",
      `<p><strong>A</strong> <em>B</em> ${EM} C</p>`,
      "**A** _B_, C",
    ],
    [
      "no space is invented inside a word",
      `<p>pre<a href="https://example.com/l">link</a>post and <strong>bold</strong>.</p>`,
      "pre[link](https://example.com/l)post and **bold**.",
    ],
  ]);
});

describe("em-dash normalization", () => {
  cases([
    [
      "a dash inside a sentence becomes a comma",
      `<p>Two clauses ${EM} one sentence.</p>`,
      "Two clauses, one sentence.",
    ],
    [
      "an unspaced dash becomes a comma",
      `<p>A silent salesperson${EM}building trust.</p>`,
      "A silent salesperson, building trust.",
    ],
    [
      "a dash after a comma does not double the comma",
      `<p>First, ${EM} then <em>second</em></p>`,
      "First, then _second_",
    ],
    [
      "a dash in a heading",
      `<h2>SEO <em>in</em> 2026 ${EM} what works</h2>`,
      "h2: SEO _in_ 2026, what works",
    ],
  ]);
});

describe("en dashes and hyphens are left as written", () => {
  cases([
    [
      "an en dash keeps its spaces next to bold",
      `<ul><li><strong>Inconsistent Brand Voice</strong> – Tone shifts ${EM} quietly.</li></ul>`,
      "• **Inconsistent Brand Voice** – Tone shifts, quietly.",
    ],
    [
      "a hyphen is kept exactly as the author typed it",
      `<p><strong>Internal Team Fatigue</strong> -Your own staff re-explains ${EM} again.</p>`,
      "**Internal Team Fatigue** -Your own staff re-explains, again.",
    ],
    [
      "hyphenated words and ranges are untouched",
      `<p>A drag-and-drop builder for 2024–2025.</p>`,
      "A drag-and-drop builder for 2024–2025.",
    ],
  ]);
});

describe("punctuation and curly apostrophes", () => {
  cases([
    [
      "curly apostrophes inside and around bold",
      `<p>It’s <strong>Nagpur’s</strong> ${EM} the city’s ${EM} best.</p>`,
      "It’s **Nagpur’s**, the city’s, best.",
    ],
    [
      "a closing bracket stays separated from the next word",
      `<p><strong>Social Media Optimization (SMO)</strong> is the process ${EM} of optimizing.</p>`,
      "**Social Media Optimization (SMO)** is the process, of optimizing.",
    ],
    [
      "a comma that ends an item is kept",
      `<ul><li>Item ${EM} detail,</li></ul>`,
      "• Item, detail,",
    ],
    [
      "entities are decoded",
      `<p>Tools &amp; tips ${EM} &ldquo;quoted&rdquo;</p>`,
      "Tools & tips, “quoted”",
    ],
  ]);
});

describe("line and paragraph boundaries", () => {
  cases([
    [
      "a dash opening a paragraph is dropped",
      `<p>${EM} Starting with a dash</p>`,
      "Starting with a dash",
    ],
    [
      "a dash closing a paragraph is dropped",
      `<p>Ending with a dash ${EM}</p>`,
      "Ending with a dash",
    ],
    [
      "a dash opening a paragraph inside bold is dropped",
      `<p><strong>${EM} Note:</strong> read this</p>`,
      "**Note:** read this",
    ],
    [
      "a dash closing a paragraph after a link is dropped",
      `<p>See <a href="https://example.com/x">this</a> ${EM}</p>`,
      "See [this](https://example.com/x)",
    ],
    [
      "dashes either side of a line break are dropped",
      `<p>Line one ${EM}<br>${EM} line two</p>`,
      "Line one⏎line two",
    ],
    [
      "each paragraph has its own edges",
      `<p>First ${EM}</p><p>${EM} Second <strong>bold</strong> ${EM} end.</p>`,
      "First | Second **bold**, end.",
    ],
    [
      "loose text and inline elements form one paragraph",
      `<div>Loose <strong>text</strong> ${EM} with a <a href="https://example.com/r">link</a> ${EM} end</div>`,
      "Loose **text**, with a [link](https://example.com/r), end",
    ],
    [
      "a dash closing loose text is dropped",
      `<div><strong>Bold</strong> text ${EM}</div>`,
      "**Bold** text",
    ],
  ]);
});

describe("structure is preserved", () => {
  it("a link keeps its href, external flag and nested bold", () => {
    const [b] = htmlToBlocks(
      `<p>See <a href="https://example.com/x">this <strong>bold</strong> link</a> ${EM} now.</p>`
    ).blocks;
    assert.equal(b.type, "paragraph");
    const link = b.type === "paragraph" ? b.content[1] : undefined;
    assert.equal(link?.type, "link");
    if (link?.type !== "link") return;
    assert.equal(link.href, "https://example.com/x");
    assert.equal(link.external, true);
    assert.deepEqual(
      link.children.map((c) => c.type),
      ["text", "strong", "text"]
    );
  });

  it("lists, headings and line breaks keep their shape", () => {
    const { blocks } = htmlToBlocks(
      `<h3>Title ${EM} part</h3><ol><li>One</li><li>Two ${EM} more</li></ol><p>a<br>b</p>`
    );
    assert.deepEqual(
      blocks.map((b) => b.type),
      ["heading", "list", "paragraph"]
    );
    assert.equal(
      blocks.map(block).join(" | "),
      "h3: Title, part | • One • Two, more | a⏎b"
    );
  });
});

describe("whole strings (titles, SEO fields) keep the original rule", () => {
  it("htmlToText", () => {
    assert.equal(htmlToText(`Title ${EM} Sub`), "Title, Sub");
    assert.equal(htmlToText(`${EM} Lead`), "Lead");
    assert.equal(htmlToText(`Ends ${EM}`), "Ends");
    assert.equal(
      htmlToText(`<strong>My Digital Savvy</strong> ${EM} Indore`),
      "My Digital Savvy, Indore"
    );
  });

  it("normalizeEmDash", () => {
    assert.equal(normalizeEmDash(` padded ${EM} text `), "padded, text");
    assert.equal(normalizeEmDash("no dash here"), "no dash here");
  });
});

describe("FAQ extraction and structure", () => {
  it("1. extracts FAQ question text cleanly", () => {
    const html = `
      <div class="elementor-widget-accordion">
        <div class="elementor-tab-title">What is your SEO process?</div>
        <div class="elementor-tab-content"><p>We audit, optimize and measure.</p></div>
      </div>
    `;
    const { faqs } = htmlToBlocks(html);
    assert.equal(faqs.length, 1);
    assert.equal(faqs[0].question, "What is your SEO process?");
  });

  it("2. extracts FAQ answer blocks accurately", () => {
    const html = `
      <details>
        <summary>How long does branding take?</summary>
        <p>Phase one takes four weeks.</p>
        <p>Phase two launches the identity.</p>
      </details>
    `;
    const { faqs } = htmlToBlocks(html);
    assert.equal(faqs.length, 1);
    assert.equal(faqs[0].question, "How long does branding take?");
    assert.equal(faqs[0].answer.length, 2);
    assert.equal(faqs[0].answer[0].type, "paragraph");
    assert.equal(faqs[0].answer[1].type, "paragraph");
  });

  it("3. extracts nested Elementor accordion content", () => {
    const html = `
      <div class="elementor-widget-n-accordion e-n-accordion">
        <div class="e-n-accordion-item">
          <div class="e-n-accordion-item-title">Do you manage Google Ads?</div>
          <div class="e-n-accordion-item-content">
            <p>Yes, we manage search and display campaigns.</p>
          </div>
        </div>
      </div>
    `;
    const { faqs } = htmlToBlocks(html);
    assert.equal(faqs.length, 1);
    assert.equal(faqs[0].question, "Do you manage Google Ads?");
    assert.equal(block(faqs[0].answer[0]), "Yes, we manage search and display campaigns.");
  });

  it("4. handles multiple FAQ entries in sequence", () => {
    const html = `
      <div class="elementor-widget-toggle">
        <div class="elementor-toggle-title">Question 1</div>
        <div class="elementor-tab-content"><p>Answer 1</p></div>
        <div class="elementor-toggle-title">Question 2</div>
        <div class="elementor-tab-content"><p>Answer 2</p></div>
      </div>
    `;
    const { faqs } = htmlToBlocks(html);
    assert.equal(faqs.length, 2);
    assert.equal(faqs[0].question, "Question 1");
    assert.equal(faqs[1].question, "Question 2");
  });

  it("5. preserves links and formatting inside FAQ answers", () => {
    const html = `
      <details>
        <summary>Where can I see case studies?</summary>
        <p>Visit our <a href="https://example.com/work">portfolio</a> for <strong>verified</strong> results.</p>
      </details>
    `;
    const { faqs } = htmlToBlocks(html);
    assert.equal(faqs.length, 1);
    const p = faqs[0].answer[0];
    assert.equal(p.type, "paragraph");
    if (p.type === "paragraph") {
      assert.equal(
        inlines(p.content),
        "Visit our [portfolio](https://example.com/work) for **verified** results."
      );
    }
  });

  it("6. ignores empty or invalid FAQ items", () => {
    const html = `
      <div class="elementor-widget-accordion">
        <div class="elementor-tab-title">   </div>
        <div class="elementor-tab-content"><p>Answer with no question</p></div>
        <div class="elementor-tab-title">Valid Question</div>
        <div class="elementor-tab-content">   </div>
      </div>
    `;
    const { faqs } = htmlToBlocks(html);
    assert.equal(faqs.length, 0);
  });

  it("7. prevents duplicate FAQ content in body blocks", () => {
    const html = `
      <h2>FAQs: General Questions</h2>
      <div class="elementor-widget-accordion">
        <div class="elementor-tab-title">What is SMO?</div>
        <div class="elementor-tab-content"><p>Social Media Optimization.</p></div>
      </div>
    `;
    const { blocks, faqs } = htmlToBlocks(html);
    assert.equal(faqs.length, 1);
    assert.equal(faqs[0].question, "What is SMO?");
    // Heading "FAQs: General Questions" is dropped from body blocks to avoid dangling duplication
    assert.equal(blocks.length, 0);
  });

  it("8. preserves correct question ordering", () => {
    const html = `
      <div class="elementor-widget-accordion">
        <div class="elementor-tab-title">Alpha Question</div>
        <div class="elementor-tab-content"><p>Alpha answer</p></div>
        <div class="elementor-tab-title">Beta Question</div>
        <div class="elementor-tab-content"><p>Beta answer</p></div>
        <div class="elementor-tab-title">Gamma Question</div>
        <div class="elementor-tab-content"><p>Gamma answer</p></div>
      </div>
    `;
    const { faqs } = htmlToBlocks(html);
    assert.deepEqual(
      faqs.map((f) => f.question),
      ["Alpha Question", "Beta Question", "Gamma Question"]
    );
  });

  it("9. preserves existing normal paragraphs around FAQs", () => {
    const html = `
      <p>Introductory paragraph before FAQ section.</p>
      <div class="elementor-widget-accordion">
        <div class="elementor-tab-title">Question Inside</div>
        <div class="elementor-tab-content"><p>Answer Inside</p></div>
      </div>
      <p>Concluding paragraph after FAQ section.</p>
    `;
    const { blocks, faqs } = htmlToBlocks(html);
    assert.equal(faqs.length, 1);
    assert.equal(blocks.length, 2);
    assert.equal(block(blocks[0]), "Introductory paragraph before FAQ section.");
    assert.equal(block(blocks[1]), "Concluding paragraph after FAQ section.");
  });

  it("10. preserves existing image/text pairs with editorial option", () => {
    const html = `
      <div class="elementor-section">
        <div class="elementor-container">
          <div class="elementor-column">
            <p>Explanation text in column one.</p>
          </div>
          <div class="elementor-column">
            <img src="https://example.com/photo.jpg" alt="Photo" width="800" height="600">
          </div>
        </div>
      </div>
    `;
    const { blocks } = htmlToBlocks(html, { editorial: true });
    assert.equal(blocks.length, 1);
    assert.equal(blocks[0].type, "media");
  });
});
