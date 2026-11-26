// Builds the nine service illustrations into public/images/services/*.svg.
//   node scripts/illustrations/build-service-art.mjs
//
// Original artwork for this site, drawn in the same visual language as the
// Lottie animations (scripts/lottie): dark UI cards, hairline edges and the
// brand accents, one accent per service (its catalogue colour). No people,
// no third-party logos and no figures or results: bars stand in for text,
// charts carry no numbers. Backgrounds are transparent; the page supplies
// the dark panel and dot grid (styles/pages/services.css), so every image
// sits in the same frame. 640 x 400 (16:10), key content kept inside the
// central band so it also reads at 2:1.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../public/images/services"
);
fs.mkdirSync(OUT, { recursive: true });

// Same palette as scripts/lottie/lib.mjs.
const C = {
  card: "#0F0F0F",
  card2: "#141414",
  card3: "#181818",
  line: "#262626",
  edge: "#2E2E2E",
  dim: "#3A3A3A",
  mute: "#4A4A4A",
  ash: "#808080",
  ink: "#EFEFEF",
  cyan: "#01FEFB",
  green: "#3BFF45",
  blue: "#4DAAFF",
  magenta: "#D42DF5",
};

/* ── primitives ──────────────────────────────────────────────────── */
const attrs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ");
const paint = ({
  fill = "none",
  stroke,
  sw,
  op,
  fop,
  sop,
  dash,
  cap,
  join,
} = {}) => ({
  fill,
  stroke,
  "stroke-width": stroke ? (sw ?? 1.5) : undefined,
  opacity: op,
  "fill-opacity": fop,
  "stroke-opacity": sop,
  "stroke-dasharray": dash,
  "stroke-linecap": cap ?? (stroke ? "round" : undefined),
  "stroke-linejoin": join ?? (stroke ? "round" : undefined),
});
const rect = (x, y, w, h, rx = 0, o = {}) =>
  `<rect ${attrs({ x, y, width: w, height: h, rx: rx || undefined, ...paint(o) })}/>`;
const circ = (cx, cy, r, o = {}) =>
  `<circle ${attrs({ cx, cy, r, ...paint(o) })}/>`;
const ell = (cx, cy, rx, ry, o = {}) =>
  `<ellipse ${attrs({ cx, cy, rx, ry, ...paint(o) })}/>`;
const pth = (d, o = {}) => `<path ${attrs({ d, ...paint(o) })}/>`;
const ln = (x1, y1, x2, y2, o = {}) =>
  pth(`M${x1} ${y1}L${x2} ${y2}`, { stroke: C.line, ...o });
const g = (body, o = {}) =>
  `<g ${attrs({ transform: o.tf, opacity: o.op, "clip-path": o.clip ? `url(#${o.clip})` : undefined })}>${body}</g>`;
/** A rounded "text" bar: stands in for a line of copy. */
const bar = (x, y, w, h = 7, fill = C.dim, op) =>
  rect(x, y, w, h, h / 2, { fill, op });
const txt = (
  x,
  y,
  s,
  {
    size = 12,
    weight = 700,
    fill = C.ink,
    anchor,
    family = "Inter, 'Segoe UI', Arial, sans-serif",
  } = {}
) =>
  `<text ${attrs({ x, y, "font-size": size, "font-weight": weight, fill, "text-anchor": anchor, "font-family": family })}>${s}</text>`;

/** App window: rounded card with three chrome dots and a header rule. */
const win = (
  x,
  y,
  w,
  h,
  { rx = 16, chrome = true, fill = C.card2, header = 36 } = {}
) =>
  rect(x, y, w, h, rx, { fill, stroke: C.line }) +
  (chrome
    ? [0, 1, 2]
        .map((i) => circ(x + 20 + i * 14, y + header / 2, 4, { fill: C.dim }))
        .join("") +
      ln(x, y + header, x + w, y + header, { stroke: C.line, sw: 1 })
    : "");

/* ── glyphs ──────────────────────────────────────────────────────── */
const starPts = (cx, cy, R, r = R * 0.45) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 ? r : R;
    return `${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
const star = (cx, cy, R, fill) =>
  `<polygon points="${starPts(cx, cy, R)}" fill="${fill}"/>`;
const pin = (x, y, s, fill, hole = C.card2) =>
  pth(
    `M${x} ${y + s * 1.25}C${x - s * 0.15} ${y + s * 0.95} ${x - s * 0.75} ${y + s * 0.5} ${x - s * 0.75} ${y}A${s * 0.75} ${s * 0.75} 0 1 1 ${x + s * 0.75} ${y}C${x + s * 0.75} ${y + s * 0.5} ${x + s * 0.15} ${y + s * 0.95} ${x} ${y + s * 1.25}Z`,
    { fill }
  ) + circ(x, y, s * 0.3, { fill: hole });
const magnifier = (cx, cy, s, color) =>
  circ(cx, cy, s, { stroke: color, sw: 2 }) +
  ln(cx + s * 0.72, cy + s * 0.72, cx + s * 1.5, cy + s * 1.5, {
    stroke: color,
    sw: 2.2,
  });
const check = (cx, cy, r, color, bg) =>
  (bg ? circ(cx, cy, r, { fill: bg }) : "") +
  pth(
    `M${cx - r * 0.42} ${cy + 0.02 * r}L${cx - r * 0.1} ${cy + r * 0.32}L${cx + r * 0.45} ${cy - r * 0.32}`,
    { stroke: color, sw: Math.max(1.6, r * 0.22) }
  );
const heart = (cx, cy, s, o) =>
  pth(
    `M${cx} ${cy + s * 0.85}C${cx - s * 1.3} ${cy - s * 0.05} ${cx - s * 0.9} ${cy - s * 1.05} ${cx} ${cy - s * 0.35}C${cx + s * 0.9} ${cy - s * 1.05} ${cx + s * 1.3} ${cy - s * 0.05} ${cx} ${cy + s * 0.85}Z`,
    o
  );
const bubble = (cx, cy, s, o) =>
  pth(
    `M${cx - s} ${cy - s * 0.7}h${s * 2}a${s * 0.3} ${s * 0.3} 0 0 1 ${s * 0.3} ${s * 0.3}v${s * 0.9}a${s * 0.3} ${s * 0.3} 0 0 1 ${-s * 0.3} ${s * 0.3}h${-s * 1.2}l${-s * 0.5} ${s * 0.45}v${-s * 0.45}h${-s * 0.3}a${s * 0.3} ${s * 0.3} 0 0 1 ${-s * 0.3} ${-s * 0.3}v${-s * 0.9}a${s * 0.3} ${s * 0.3} 0 0 1 ${s * 0.3} ${-s * 0.3}z`,
    o
  );
const send = (cx, cy, s, o) =>
  pth(
    `M${cx - s} ${cy}L${cx + s} ${cy - s * 0.8}L${cx + s * 0.25} ${cy + s * 0.95}L${cx - s * 0.05} ${cy + s * 0.15}Z`,
    o
  );
const playTri = (cx, cy, s, fill) =>
  pth(
    `M${cx - s * 0.4} ${cy - s * 0.6}L${cx + s * 0.6} ${cy}L${cx - s * 0.4} ${cy + s * 0.6}Z`,
    { fill }
  );
const cursor = (x, y, s = 1) =>
  pth(
    `M${x} ${y}l0 ${22 * s}l${6 * s} ${-6 * s}l${4 * s} ${9 * s}l${4 * s} ${-2 * s}l${-4 * s} ${-9 * s}l${8 * s} 0Z`,
    { fill: C.ink, stroke: "#080808", sw: 1.5 }
  );
const upBadge = (cx, cy, r, color) =>
  circ(cx, cy, r, { fill: color }) +
  pth(
    `M${cx} ${cy + r * 0.45}V${cy - r * 0.45}M${cx - r * 0.38} ${cy - r * 0.08}L${cx} ${cy - r * 0.45}L${cx + r * 0.38} ${cy - r * 0.08}`,
    { stroke: "#080808", sw: 2.2 }
  );

/* ── defs ────────────────────────────────────────────────────────── */
const glowDef = (id, color, op = 0.22) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
const linDef = (id, stops, x2 = 1, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops
    .map(
      ([o, c, a = 1]) =>
        `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`
    )
    .join("")}</linearGradient>`;
const clipDef = (id, x, y, w, h, rx) =>
  `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>`;

const svg = (defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400" fill="none">` +
  `<defs>${defs.join("")}</defs>${body}</svg>\n`;

const art = {};

/* ═══ 1 · LOCAL SEO & GMB · a local map, your pin, the local pack ═══ */
art["local-seo-gmb-optimization"] = (() => {
  const A = C.cyan;
  const map = (() => {
    const roads = [
      pth("M30 150 L460 120", { stroke: "#1F1F1F", sw: 16 }),
      pth("M180 30 L240 380", { stroke: "#1F1F1F", sw: 16 }),
      pth("M30 270 C140 250 260 300 460 250", { stroke: "#1C1C1C", sw: 12 }),
      ...[80, 330, 400].map((x) =>
        pth(`M${x} 30 L${x + 20} 380`, { stroke: "#181818", sw: 7 })
      ),
      ...[95, 205, 330].map((y) =>
        pth(`M30 ${y} L460 ${y - 18}`, { stroke: "#181818", sw: 7 })
      ),
    ].join("");
    const park = pth("M270 180 L360 168 L372 236 L282 248 Z", {
      fill: C.green,
      op: 0.09,
    });
    const river = pth("M30 345 C120 320 210 360 300 330 S430 300 460 318", {
      stroke: C.blue,
      sw: 14,
      op: 0.14,
    });
    const others = [
      [110, 118],
      [300, 92],
      [398, 220],
      [128, 300],
      [342, 290],
    ]
      .map(([x, y]) => pin(x, y, 9, C.dim, "#141414"))
      .join("");
    return g(
      rect(40, 40, 420, 320, 0, { fill: "#101010" }) +
        river +
        park +
        roads +
        others,
      { clip: "map" }
    );
  })();
  const you = [230, 182];
  const pulse =
    ell(you[0], you[1] + 26, 22, 6, { fill: "#000", op: 0.5 }) +
    circ(you[0], you[1] + 4, 38, { stroke: A, sw: 1.5, sop: 0.25 }) +
    circ(you[0], you[1] + 4, 24, { stroke: A, sw: 1.5, sop: 0.5 }) +
    pin(you[0], you[1], 17, A, "#101010");
  const search =
    rect(60, 58, 262, 38, 19, { fill: C.card2, stroke: C.edge }) +
    magnifier(82, 75, 6, C.ash) +
    bar(100, 74, 120, 6, C.mute) +
    pin(300, 73, 6, A, C.card2);
  const pack = (() => {
    const x = 372,
      y = 128,
      w = 236,
      rows = [0, 1, 2];
    let s = rect(x, y, w, 232, 14, { fill: C.card2, stroke: C.line });
    s +=
      bar(x + 18, y + 18, 70, 6, C.ash, 0.8) +
      bar(x + w - 46, y + 18, 28, 6, C.dim);
    rows.forEach((i) => {
      const ry = y + 42 + i * 62,
        top = i === 0;
      if (top)
        s += rect(x + 8, ry - 6, w - 16, 56, 10, {
          fill: A,
          fop: 0.05,
          stroke: A,
          sop: 0.55,
        });
      s += pin(x + 28, ry + 12, 8, top ? A : C.dim, top ? "#0E1A1A" : C.card2);
      s += bar(
        x + 46,
        ry + 4,
        top ? 112 : 96,
        7,
        top ? C.ink : C.mute,
        top ? 0.9 : 1
      );
      for (let k = 0; k < 5; k++)
        s += star(
          x + 51 + k * 13,
          ry + 25,
          5,
          top ? A : k < 4 - i ? C.mute : C.line
        );
      s += bar(x + 122, ry + 22, 52, 6, C.line);
      s += rect(x + w - 50, ry + 6, 34, 18, 9, {
        stroke: top ? A : C.dim,
        sop: top ? 0.8 : 1,
      });
    });
    return s;
  })();
  return svg(
    [clipDef("map", 40, 40, 420, 320, 18), glowDef("glow", A, 0.3)],
    rect(40, 40, 420, 320, 18, { fill: "#101010" }) +
      map +
      rect(40, 40, 420, 320, 18, { stroke: C.line }) +
      ell(230, 190, 120, 90, { fill: "url(#glow)" }) +
      pulse +
      search +
      pack
  );
})();

/* ═══ 2 · SOCIAL MEDIA MANAGEMENT · the month planned, a post scheduled ═══ */
art["social-media-management"] = (() => {
  const A = C.green;
  const x0 = 40,
    y0 = 44;
  let cal = win(x0, y0, 364, 312, { chrome: false });
  cal +=
    bar(x0 + 22, y0 + 22, 92, 9, C.ink, 0.85) +
    bar(x0 + 122, y0 + 23, 40, 7, C.dim);
  cal += pth(
    `M${x0 + 316} ${y0 + 22}l-6 5l6 5M${x0 + 336} ${y0 + 22}l6 5l-6 5`,
    { stroke: C.ash, sw: 1.8 }
  );
  for (let d = 0; d < 7; d++)
    cal += bar(x0 + 22 + d * 46 + 14, y0 + 52, 16, 5, C.dim);
  const chip = {
    2: C.green,
    5: C.cyan,
    9: C.magenta,
    11: C.green,
    15: C.blue,
    17: C.green,
    20: C.cyan,
    23: C.magenta,
    26: C.green,
    29: C.blue,
    31: C.green,
  };
  const thumb = new Set([5, 15, 26]);
  const done = new Set([2, 5, 9]);
  for (let i = 0; i < 35; i++) {
    const cx = x0 + 22 + (i % 7) * 46,
      cy = y0 + 66 + Math.floor(i / 7) * 46;
    const today = i === 11;
    cal += rect(cx, cy, 40, 40, 7, {
      fill: today ? "#132013" : C.card3,
      stroke: today ? A : undefined,
      sop: 0.9,
    });
    cal += bar(cx + 6, cy + 6, 8, 4, today ? A : C.mute);
    if (chip[i]) {
      if (thumb.has(i)) {
        cal += rect(cx + 6, cy + 14, 28, 14, 3, { fill: chip[i], op: 0.22 });
        cal += pth(`M${cx + 8} ${cy + 26}l7 -7l5 5l4 -3l8 5`, {
          stroke: chip[i],
          sw: 1.4,
          sop: 0.9,
        });
      } else cal += bar(cx + 6, cy + 26, 28, 6, chip[i], 0.85);
    }
    if (done.has(i)) cal += check(cx + 31, cy + 9, 6, "#080808", A);
  }
  // phone with the post that goes out today
  const px = 432,
    py = 36;
  let ph = rect(px, py, 176, 328, 26, { fill: C.card2, stroke: C.edge });
  ph += bar(px + 70, py + 12, 36, 5, C.dim);
  ph += circ(px + 30, py + 44, 12, { fill: "#132013", stroke: A, sw: 2 });
  ph +=
    bar(px + 50, py + 37, 70, 6, C.ink, 0.85) +
    bar(px + 50, py + 48, 44, 5, C.dim);
  ph += rect(px + 12, py + 66, 152, 152, 10, { fill: "url(#post)" });
  ph += circ(px + 120, py + 104, 14, { fill: A, op: 0.55 });
  ph += pth(`M${px + 12} ${py + 200}l46 -46l30 30l22 -18l64 50v2H${px + 12}Z`, {
    fill: "#0A0A0A",
    op: 0.55,
  });
  ph += heart(px + 26, py + 236, 7, { fill: A });
  ph += bubble(px + 56, py + 236, 7, { stroke: C.ash, sw: 1.6 });
  ph += send(px + 86, py + 236, 7, { stroke: C.ash, sw: 1.6 });
  ph += pth(`M${px + 148} ${py + 229}v14l-6 -4l-6 4v-14z`, {
    stroke: C.ash,
    sw: 1.6,
  });
  ph +=
    bar(px + 16, py + 258, 132, 6, C.mute) +
    bar(px + 16, py + 272, 104, 6, C.line) +
    bar(px + 16, py + 286, 116, 6, C.line);
  // the link: today's slot -> the post, with a clock
  const link =
    pth(
      `M${x0 + 22 + 4 * 46 + 40} ${y0 + 66 + 46 + 20} C 400 160, 410 110, ${px - 4} 110`,
      { stroke: A, sw: 1.6, dash: "4 5", sop: 0.8 }
    ) +
    circ(405, 128, 13, { fill: C.card, stroke: A, sw: 1.6 }) +
    pth("M405 121v7l5 3", { stroke: A, sw: 1.6 });
  return svg(
    [
      glowDef("glow", A, 0.2),
      linDef("post", [
        [0, C.green, 0.35],
        [1, C.cyan, 0.15],
      ]),
    ],
    ell(500, 200, 150, 150, { fill: "url(#glow)" }) + cal + ph + link
  );
})();

/* ═══ 3 · SOCIAL MEDIA MARKETING · a sponsored creative, its audience, its reach ═══ */
art["social-media-marketing"] = (() => {
  const A = C.cyan;
  const x = 48,
    y = 36;
  let ad = rect(x, y, 268, 328, 16, { fill: C.card2, stroke: C.line });
  ad += circ(x + 26, y + 28, 11, { fill: "#0E1A1A", stroke: A, sw: 2 });
  ad +=
    bar(x + 44, y + 20, 84, 6, C.ink, 0.85) + bar(x + 44, y + 31, 52, 5, C.dim);
  ad += [0, 1, 2]
    .map((i) => circ(x + 232 + i * 7, y + 28, 1.8, { fill: C.ash }))
    .join("");
  ad += rect(x + 14, y + 52, 240, 172, 10, { fill: "url(#creative)" });
  ad += circ(x + 196, y + 108, 34, { fill: A, op: 0.18 });
  ad += rect(x + 160, y + 92, 64, 84, 14, {
    fill: "#0B1414",
    stroke: A,
    sw: 1.6,
    sop: 0.8,
  });
  ad += rect(x + 174, y + 104, 36, 46, 8, { fill: A, op: 0.28 });
  ad += bar(x + 182, y + 158, 20, 5, A, 0.7);
  ad +=
    bar(x + 30, y + 92, 104, 11, C.ink, 0.92) +
    bar(x + 30, y + 110, 84, 11, C.ink, 0.92);
  ad +=
    bar(x + 30, y + 134, 96, 6, C.ash, 0.8) +
    bar(x + 30, y + 146, 72, 6, C.ash, 0.6);
  ad += rect(x + 30, y + 172, 74, 26, 13, { fill: A });
  ad +=
    bar(x + 42, y + 182, 36, 6, "#062222") +
    pth(`M${x + 86} ${y + 181}l4 4l-4 4`, { stroke: "#062222", sw: 1.8 });
  ad += rect(x + 14, y + 236, 240, 34, 8, {
    fill: A,
    fop: 0.08,
    stroke: A,
    sop: 0.5,
  });
  ad +=
    bar(x + 28, y + 250, 88, 6, A, 0.85) +
    pth(`M${x + 232} ${y + 248}l5 5l-5 5`, { stroke: A, sw: 1.8 });
  ad += heart(x + 30, y + 296, 7.5, { fill: C.magenta });
  ad += bubble(x + 62, y + 296, 7.5, { stroke: C.ash, sw: 1.6 });
  ad += send(x + 94, y + 296, 7.5, { stroke: C.ash, sw: 1.6 });
  ad += bar(x + 22, y + 316, 120, 5, C.line);
  // audience: three overlapping segments
  const ax = 352,
    ay = 52;
  let aud = rect(ax, ay, 248, 150, 14, { fill: C.card2, stroke: C.line });
  aud += bar(ax + 18, ay + 18, 66, 6, C.ash, 0.8);
  aud += circ(ax + 96, ay + 86, 36, {
    fill: C.cyan,
    fop: 0.1,
    stroke: C.cyan,
    sop: 0.7,
  });
  aud += circ(ax + 140, ay + 86, 36, {
    fill: C.blue,
    fop: 0.1,
    stroke: C.blue,
    sop: 0.7,
  });
  aud += circ(ax + 118, ay + 118, 36, {
    fill: C.magenta,
    fop: 0.1,
    stroke: C.magenta,
    sop: 0.7,
  });
  aud += circ(ax + 118, ay + 98, 5, { fill: C.ink });
  aud += [0, 1, 2]
    .map((i) =>
      bar(
        ax + 186,
        ay + 52 + i * 26,
        44 - i * 8,
        6,
        [C.cyan, C.blue, C.magenta][i],
        0.75
      )
    )
    .join("");
  // reach: a rising line, no figures
  const rx = 352,
    ry = 218;
  let reach = rect(rx, ry, 248, 142, 14, { fill: C.card2, stroke: C.line });
  reach += bar(rx + 18, ry + 18, 56, 6, C.ash, 0.8);
  reach += [0, 1, 2]
    .map((i) =>
      ln(rx + 18, ry + 52 + i * 26, rx + 230, ry + 52 + i * 26, {
        stroke: "#1C1C1C",
        sw: 1,
        dash: "3 5",
      })
    )
    .join("");
  const pts = [
    [rx + 20, ry + 116],
    [rx + 64, ry + 104],
    [rx + 104, ry + 110],
    [rx + 146, ry + 84],
    [rx + 186, ry + 72],
    [rx + 226, ry + 44],
  ];
  const d = "M" + pts.map((p) => p.join(" ")).join("L");
  reach += pth(`${d}L${rx + 226} ${ry + 128}L${rx + 20} ${ry + 128}Z`, {
    fill: "url(#area)",
  });
  reach += pth(d, { stroke: A, sw: 2.5 });
  reach +=
    circ(rx + 226, ry + 44, 5, { fill: A }) +
    circ(rx + 226, ry + 44, 11, { stroke: A, sop: 0.4 });
  // floating reactions
  const fl =
    circ(326, 52, 17, { fill: C.magenta }) +
    heart(326, 53, 7, { fill: "#080808" }) +
    circ(332, 214, 14, { fill: C.blue }) +
    pth(
      "M326 216h3v6h-3zM330 216l4 -7c2 0 3 1 3 3l-1 4h4c1 0 2 1 2 2l-2 5c0 1 -1 1 -2 1h-8z",
      { fill: "#080808" }
    );
  return svg(
    [
      glowDef("glow", A, 0.2),
      linDef("creative", [
        [0, C.cyan, 0.32],
        [0.55, C.blue, 0.14],
        [1, "#0B0B0B", 1],
      ]),
      linDef(
        "area",
        [
          [0, A, 0.28],
          [1, A, 0],
        ],
        0,
        1
      ),
    ],
    ell(180, 200, 170, 170, { fill: "url(#glow)" }) + ad + aud + reach + fl
  );
})();

/* ═══ 4 · SEO · the results page, your page climbing, the audit behind it ═══ */
art["search-engine-optimization"] = (() => {
  const A = C.blue;
  const x = 32,
    y = 34;
  let w = win(x, y, 404, 332);
  w += bar(x + 300, y + 15, 84, 7, C.line);
  w += rect(x + 20, y + 52, 364, 40, 20, { fill: C.card, stroke: C.edge });
  w +=
    magnifier(x + 42, y + 71, 6.5, A) +
    bar(x + 62, y + 69, 150, 7, C.ink, 0.75) +
    ln(x + 218, y + 64, x + 218, y + 79, { stroke: A, sw: 1.6 });
  for (let i = 0; i < 4; i++) {
    const ry = y + 110 + i * 54,
      top = i === 0;
    if (top)
      w += rect(x + 10, ry - 8, 384, 52, 10, {
        fill: A,
        fop: 0.06,
        stroke: A,
        sop: 0.6,
      });
    w += circ(x + 30, ry + 6, 7, { fill: top ? A : C.dim, op: top ? 0.9 : 1 });
    w += bar(x + 44, ry + 3, 86, 5, C.mute);
    w += bar(
      x + 22,
      ry + 16,
      top ? 228 : 196 - i * 18,
      8,
      top ? A : "#3F5266",
      top ? 1 : 0.9
    );
    w +=
      bar(x + 22, ry + 30, 300, 5, C.line) +
      bar(x + 22, ry + 39, 220 - i * 20, 5, C.line);
  }
  w += upBadge(x + 372, y + 128, 13, A);
  // keyword research
  const kx = 452,
    ky = 46;
  let kw = rect(kx, ky, 160, 146, 14, { fill: C.card2, stroke: C.line });
  kw += bar(kx + 16, ky + 16, 72, 6, C.ash, 0.8);
  for (let i = 0; i < 4; i++) {
    const ry = ky + 42 + i * 24;
    kw +=
      magnifier(kx + 21, ry + 3, 3.5, C.mute) +
      bar(
        kx + 32,
        ry,
        [74, 60, 82, 52][i],
        6,
        i === 0 ? C.ink : C.mute,
        i === 0 ? 0.85 : 1
      );
    for (let k = 0; k < 3; k++)
      kw += rect(kx + 122 + k * 9, ry - 2, 6, 10, 2, {
        fill: k < 3 - (i % 3) ? A : C.line,
        op: k < 3 - (i % 3) ? 0.85 : 1,
      });
  }
  // site audit
  const ax = 452,
    ay = 208;
  let au = rect(ax, ay, 160, 158, 14, { fill: C.card2, stroke: C.line });
  au += bar(ax + 16, ay + 16, 56, 6, C.ash, 0.8);
  au += pth(`M${ax + 44} ${ay + 82}A36 36 0 0 1 ${ax + 116} ${ay + 82}`, {
    stroke: C.line,
    sw: 9,
  });
  au += pth(`M${ax + 44} ${ay + 82}A36 36 0 0 1 ${ax + 107} ${ay + 60}`, {
    stroke: A,
    sw: 9,
  });
  au += check(ax + 80, ay + 74, 9, A);
  for (let i = 0; i < 3; i++)
    au +=
      check(ax + 24, ay + 106 + i * 17, 6, "#080808", C.green) +
      bar(ax + 38, ay + 103 + i * 17, [84, 70, 92][i], 6, C.mute);
  return svg(
    [glowDef("glow", A, 0.22)],
    ell(220, 160, 200, 140, { fill: "url(#glow)" }) + w + kw + au
  );
})();

/* ═══ 5 · SEM · the paid result that gets the click, the campaign behind it ═══ */
art["search-engine-marketing"] = (() => {
  const A = C.magenta;
  const x = 32,
    y = 40;
  let w = win(x, y, 340, 320);
  w += rect(x + 20, y + 52, 300, 38, 19, { fill: C.card, stroke: C.edge });
  w +=
    magnifier(x + 41, y + 70, 6.5, C.ash) +
    bar(x + 60, y + 68, 124, 7, C.ink, 0.75);
  // the ad
  w += rect(x + 12, y + 102, 316, 106, 12, {
    fill: A,
    fop: 0.07,
    stroke: A,
    sop: 0.65,
  });
  w +=
    rect(x + 26, y + 116, 26, 15, 4, { stroke: A, sw: 1.4 }) +
    txt(x + 39, y + 127.5, "Ad", {
      size: 9.5,
      weight: 800,
      fill: A,
      anchor: "middle",
    });
  w += bar(x + 60, y + 120, 92, 5, C.mute);
  w += bar(x + 26, y + 140, 220, 9, A);
  w +=
    bar(x + 26, y + 158, 268, 5, C.dim) + bar(x + 26, y + 168, 200, 5, C.dim);
  w += [0, 1, 2, 3]
    .map((i) =>
      rect(x + 26 + i * 72, y + 184, 62, 14, 7, { stroke: A, sop: 0.45 })
    )
    .join("");
  // organic below, quieter
  for (let i = 0; i < 2; i++) {
    const ry = y + 228 + i * 44;
    w +=
      circ(x + 30, ry + 5, 6, { fill: C.dim }) +
      bar(x + 42, ry + 2, 72, 5, C.mute);
    w +=
      bar(x + 22, ry + 14, 170 - i * 30, 7, "#5A3A66") +
      bar(x + 22, ry + 27, 250, 5, C.line);
  }
  const click =
    circ(x + 178, y + 145, 18, { stroke: A, sop: 0.35 }) +
    circ(x + 178, y + 145, 9, { stroke: A, sop: 0.7 }) +
    cursor(x + 178, y + 145);
  // campaign performance (no figures)
  const cx = 392,
    cy = 40;
  let cp = rect(cx, cy, 216, 168, 14, { fill: C.card2, stroke: C.line });
  cp +=
    bar(cx + 16, cy + 16, 78, 6, C.ash, 0.8) +
    rect(cx + 160, cy + 12, 40, 14, 7, { stroke: C.dim });
  const hs = [44, 58, 52, 76, 70, 96];
  hs.forEach(
    (h, i) =>
      (cp += rect(cx + 22 + i * 30, cy + 148 - h, 18, h, 4, {
        fill: i === hs.length - 1 ? A : "#222",
        op: i === hs.length - 1 ? 0.9 : 1,
      }))
  );
  const lp = hs.map((h, i) => [cx + 31 + i * 30, cy + 132 - h * 0.95]);
  cp +=
    pth("M" + lp.map((p) => p.join(" ")).join("L"), { stroke: A, sw: 2.2 }) +
    circ(...lp[lp.length - 1], 4.5, { fill: C.ink });
  // conversion funnel
  const fx = 392,
    fy = 224;
  let fn = rect(fx, fy, 216, 136, 14, { fill: C.card2, stroke: C.line });
  fn += bar(fx + 16, fy + 16, 64, 6, C.ash, 0.8);
  [
    [180, C.dim, 1],
    [128, A, 0.5],
    [76, A, 1],
  ].forEach(
    ([wd, col, op], i) =>
      (fn += rect(fx + 108 - wd / 2, fy + 40 + i * 28, wd, 20, 10, {
        fill: col,
        op,
      }))
  );
  fn += check(fx + 172, fy + 106, 10, "#080808", C.green);
  return svg(
    [glowDef("glow", A, 0.22)],
    ell(200, 160, 190, 140, { fill: "url(#glow)" }) + w + cp + fn + click
  );
})();

/* ═══ 6 · GRAPHIC DESIGN · an artboard, a mark under construction, colour and type ═══ */
art["graphic-designing"] = (() => {
  const A = C.cyan;
  let w = win(28, 32, 584, 336);
  // toolbar
  w += rect(44, 82, 40, 270, 10, { fill: C.card, stroke: C.line });
  const tools = [
    (cx, cy, c) =>
      pth(`M${cx - 6} ${cy + 7}l2 -7l8 -8l5 5l-8 8z M${cx + 2} ${cy - 6}l5 5`, {
        stroke: c,
        sw: 1.6,
      }),
    (cx, cy, c) => rect(cx - 7, cy - 6, 14, 12, 2, { stroke: c, sw: 1.6 }),
    (cx, cy, c) => circ(cx, cy, 7, { stroke: c, sw: 1.6 }),
    (cx, cy, c) =>
      pth(`M${cx - 6} ${cy - 6}h12M${cx} ${cy - 6}v13`, { stroke: c, sw: 1.8 }),
    (cx, cy, c) =>
      pth(`M${cx - 6} ${cy + 7}l9 -9m-2 -4l6 6m-4 -6l2 -2a2 2 0 0 1 3 3l-2 2`, {
        stroke: c,
        sw: 1.6,
      }),
  ];
  tools.forEach((t, i) => {
    const cy = 106 + i * 40;
    if (i === 0) w += rect(50, cy - 14, 28, 28, 7, { fill: A, op: 0.16 });
    w += t(64, cy, i === 0 ? A : C.ash);
  });
  // artboard + the mark being drawn
  w += rect(100, 82, 300, 270, 6, { fill: "#0B0B0B", stroke: C.edge });
  w += rect(150, 112, 200, 200, 0, {
    stroke: A,
    sw: 1,
    sop: 0.45,
    dash: "4 4",
  });
  // construction guides, then a curved four-point brand mark
  const [mx, my, R] = [250, 212, 76];
  w += circ(mx, my, R, { stroke: C.ink, sw: 1, sop: 0.22, dash: "3 5" });
  w += circ(mx, my, 34, { stroke: C.ink, sw: 1, sop: 0.16, dash: "3 5" });
  w +=
    ln(mx - R - 14, my, mx + R + 14, my, { stroke: C.ink, sw: 1, sop: 0.12 }) +
    ln(mx, my - R - 14, mx, my + R + 14, { stroke: C.ink, sw: 1, sop: 0.12 });
  const q = 14;
  w += pth(
    `M${mx} ${my - R}Q${mx + q} ${my - q} ${mx + R} ${my}Q${mx + q} ${my + q} ${mx} ${my + R}Q${mx - q} ${my + q} ${mx - R} ${my}Q${mx - q} ${my - q} ${mx} ${my - R}Z`,
    { fill: "url(#mark)" }
  );
  w += circ(mx, my, 9, { fill: "#0B0B0B" }) + circ(mx, my, 4, { fill: C.ink });
  // the selected anchor and its handles
  w +=
    ln(mx + R, my, mx + R - 30, my - 32, { stroke: A, sw: 1.2 }) +
    ln(mx + R, my, mx + R - 30, my + 32, { stroke: A, sw: 1.2 });
  w +=
    circ(mx + R - 30, my - 32, 4, { fill: A }) +
    circ(mx + R - 30, my + 32, 4, { fill: A });
  [
    [mx, my - R],
    [mx + R, my],
    [mx, my + R],
    [mx - R, my],
  ].forEach(
    ([ax, ay], i) =>
      (w += rect(ax - 4.5, ay - 4.5, 9, 9, 1.5, {
        fill: i === 1 ? A : C.ink,
        stroke: "#0B0B0B",
        sw: 1.2,
      }))
  );
  w += pth("M342 166 l13 -13 l7 7 l-13 13 z M342 166 l-4 11 l11 -4", {
    fill: C.ink,
    stroke: "#0B0B0B",
    sw: 1.2,
  });
  // colour + type panel
  w += rect(416, 82, 180, 270, 10, { fill: C.card, stroke: C.line });
  w += bar(432, 98, 46, 6, C.ash, 0.8);
  [C.cyan, C.green, C.blue, C.magenta, C.ink].forEach((col, i) => {
    w += circ(446 + i * 30, 132, 11, { fill: col });
    if (i === 0) w += circ(446, 132, 16, { stroke: C.ink, sw: 1.5, sop: 0.7 });
  });
  w += ln(432, 162, 580, 162, { stroke: C.line, sw: 1 });
  w += bar(432, 176, 38, 6, C.ash, 0.8);
  w += txt(432, 238, "Aa", { size: 56, weight: 800, fill: C.ink });
  w +=
    bar(520, 204, 58, 9, C.ink, 0.8) +
    bar(520, 220, 46, 7, C.mute) +
    bar(520, 233, 52, 5, C.dim);
  w += ln(432, 258, 580, 258, { stroke: C.line, sw: 1 });
  // social creatives in the set
  [
    [432, C.cyan],
    [482, C.magenta],
    [532, C.green],
  ].forEach(([cx, col]) => {
    w += rect(cx, 272, 44, 64, 6, {
      fill: col,
      op: 0.16,
      stroke: col,
      sop: 0.55,
    });
    w +=
      bar(cx + 7, 300, 30, 6, C.ink, 0.85) + bar(cx + 7, 311, 20, 5, col, 0.9);
  });
  return svg(
    [
      glowDef("glow", A, 0.2),
      linDef("mark", [
        [0, C.cyan],
        [0.55, C.blue],
        [1, C.magenta],
      ]),
    ],
    ell(250, 210, 170, 150, { fill: "url(#glow)" }) + w
  );
})();

/* ═══ 7 · WEBSITE DEVELOPMENT · one layout, every screen, real code ═══ */
art["website-development"] = (() => {
  const A = C.blue;
  const x = 36,
    y = 36;
  let d = win(x, y, 420, 268, { rx: 14, header: 30 });
  d += rect(x + 80, y + 9, 200, 13, 6.5, {
    fill: C.card,
    stroke: C.line,
    sw: 1,
  });
  // page inside the desktop
  d += rect(x + 18, y + 44, 18, 12, 3, { fill: A, op: 0.85 });
  d += [0, 1, 2, 3]
    .map((i) => bar(x + 200 + i * 36, y + 47, 26, 5, C.mute))
    .join("");
  d += rect(x + 350, y + 42, 52, 16, 8, { fill: A });
  d +=
    bar(x + 22, y + 86, 170, 12, C.ink, 0.92) +
    bar(x + 22, y + 104, 130, 12, C.ink, 0.92);
  d +=
    bar(x + 22, y + 128, 180, 6, C.ash, 0.7) +
    bar(x + 22, y + 140, 150, 6, C.ash, 0.5);
  d +=
    rect(x + 22, y + 160, 74, 22, 11, { fill: A }) +
    rect(x + 104, y + 160, 66, 22, 11, { stroke: C.dim });
  d += rect(x + 228, y + 78, 172, 108, 10, { fill: "url(#shot)" });
  d += pth(
    `M${x + 228} ${y + 176}l46 -40l30 26l24 -18l72 46v6a10 10 0 0 1 -10 10h-152a10 10 0 0 1 -10 -10z`,
    { fill: "#080808", op: 0.5 }
  );
  d += circ(x + 360, y + 106, 12, { fill: C.cyan, op: 0.6 });
  [0, 1, 2].forEach((i) => {
    const cx = x + 22 + i * 128;
    d += rect(cx, y + 202, 118, 50, 8, {
      fill: C.card3,
      stroke: C.line,
      sw: 1,
    });
    d += rect(cx + 10, y + 212, 14, 14, 4, {
      fill: [C.blue, C.cyan, C.green][i],
      op: 0.75,
    });
    d +=
      bar(cx + 32, y + 214, 58, 6, C.mute) +
      bar(cx + 10, y + 234, 88, 5, C.line);
  });
  // phone: same page, reflowed
  const px = 480,
    py = 92;
  let p = rect(px, py, 128, 258, 22, { fill: C.card2, stroke: C.edge });
  p += bar(px + 46, py + 10, 36, 5, C.dim);
  p +=
    rect(px + 12, py + 28, 12, 9, 2, { fill: A, op: 0.85 }) +
    pth(
      `M${px + 98} ${py + 29}h16M${px + 98} ${py + 34}h16M${px + 98} ${py + 39}h16`,
      { stroke: C.ash, sw: 1.6 }
    );
  p +=
    bar(px + 12, py + 56, 96, 9, C.ink, 0.92) +
    bar(px + 12, py + 70, 72, 9, C.ink, 0.92);
  p += bar(px + 12, py + 88, 100, 5, C.ash, 0.6);
  p += rect(px + 12, py + 102, 104, 64, 8, { fill: "url(#shot)" });
  p += rect(px + 12, py + 176, 60, 18, 9, { fill: A });
  p +=
    rect(px + 12, py + 204, 104, 38, 7, {
      fill: C.card3,
      stroke: C.line,
      sw: 1,
    }) +
    rect(px + 20, py + 212, 10, 10, 3, { fill: C.cyan, op: 0.75 }) +
    bar(px + 36, py + 214, 50, 5, C.mute);
  // code
  const cx = 56,
    cy = 252;
  let c = rect(cx, cy, 252, 116, 12, { fill: "#0C0C0C", stroke: C.edge });
  c += pth(
    `M${cx + 222} ${cy + 14}l-7 6l7 6M${cx + 234} ${cy + 14}l7 6l-7 6M${cx + 231} ${cy + 12}l-4 16`,
    { stroke: A, sw: 1.6 }
  );
  const rows = [
    [
      0,
      [
        [C.magenta, 34],
        [C.blue, 46],
        [C.green, 58],
      ],
    ],
    [
      14,
      [
        [C.blue, 40],
        [C.ink, 70],
      ],
    ],
    [
      28,
      [
        [C.magenta, 28],
        [C.green, 84],
        [C.mute, 30],
      ],
    ],
    [
      14,
      [
        [C.cyan, 52],
        [C.mute, 64],
      ],
    ],
    [0, [[C.magenta, 40]]],
  ];
  rows.forEach(([ind, toks], i) => {
    let tx = cx + 34 + ind;
    c += bar(cx + 14, cy + 18 + i * 18, 10, 5, C.line);
    toks.forEach(([col, wd]) => {
      c += bar(tx, cy + 18 + i * 18, wd, 6, col, col === C.ink ? 0.7 : 0.8);
      tx += wd + 7;
    });
  });
  return svg(
    [
      glowDef("glow", A, 0.22),
      linDef("shot", [
        [0, C.blue, 0.4],
        [1, C.cyan, 0.12],
      ]),
    ],
    ell(260, 170, 220, 150, { fill: "url(#glow)" }) + d + p + c
  );
})();

/* ═══ 8 · VIDEO EDITING · preview, grade, and the timeline it's cut on ═══ */
art["video-editing"] = (() => {
  const A = C.green;
  let w = win(28, 28, 584, 344);
  // preview monitor
  w += rect(46, 80, 312, 176, 8, { fill: "url(#sky)" });
  w += circ(286, 128, 16, { fill: C.cyan, op: 0.5 });
  w += pth(
    "M46 222 C110 176 160 200 210 186 S300 160 358 200 V248 a8 8 0 0 1 -8 8 H54 a8 8 0 0 1 -8 -8 Z",
    { fill: "#0A140B" }
  );
  w += pth(
    "M46 236 C120 214 200 232 260 220 S330 214 358 226 V248 a8 8 0 0 1 -8 8 H54 a8 8 0 0 1 -8 -8 Z",
    { fill: "#060A06" }
  );
  const cn = (x, y, dx, dy) =>
    pth(`M${x} ${y + dy * 14}V${y}H${x + dx * 14}`, {
      stroke: C.ink,
      sw: 1.5,
      sop: 0.55,
    });
  w +=
    cn(58, 92, 1, 1) +
    cn(346, 92, -1, 1) +
    cn(58, 244, 1, -1) +
    cn(346, 244, -1, -1);
  w +=
    circ(202, 168, 22, { fill: "#080808", op: 0.55, stroke: C.ink, sop: 0.6 }) +
    playTri(204, 168, 18, C.ink);
  w += bar(46, 266, 312, 4, C.line) + bar(46, 266, 150, 4, A);
  // grade panel
  w += rect(374, 80, 220, 190, 8, { fill: C.card, stroke: C.line });
  w += bar(388, 94, 54, 6, C.ash, 0.8);
  [
    [414, C.cyan],
    [484, C.green],
    [554, C.magenta],
  ].forEach(([cx, col], i) => {
    w +=
      circ(cx, 146, 26, { stroke: C.edge, sw: 1.5 }) +
      circ(cx, 146, 26, { fill: col, op: 0.07 });
    w +=
      ln(cx - 26, 146, cx + 26, 146, { stroke: C.line, sw: 1 }) +
      ln(cx, 120, cx, 172, { stroke: C.line, sw: 1 });
    const off = [
      [-7, -8],
      [6, -4],
      [3, 9],
    ][i];
    w += circ(cx + off[0], 146 + off[1], 4.5, { fill: col });
  });
  [0, 1, 2].forEach((i) => {
    const sy = 200 + i * 22;
    w +=
      bar(388, sy, 192, 4, C.line) +
      bar(388, sy, [120, 84, 150][i], 4, i === 1 ? A : C.mute) +
      circ(388 + [120, 84, 150][i], sy + 2, 6, { fill: C.ink });
  });
  // timeline
  const tx = 46,
    ty = 286;
  w += rect(tx, ty, 548, 72, 6, { fill: C.card, stroke: C.line });
  for (let k = 0; k <= 27; k++)
    w += ln(
      tx + 10 + k * 19.5,
      ty + 6,
      tx + 10 + k * 19.5,
      ty + (k % 4 ? 10 : 13),
      { stroke: C.dim, sw: 1 }
    );
  [
    [24, 66],
    [100, 52],
  ].forEach(
    ([s, l]) =>
      (w += rect(tx + 10 + s, ty + 18, l, 10, 3, { fill: C.cyan, op: 0.75 }))
  );
  [
    [0, 118],
    [122, 96],
    [222, 150],
    [376, 160],
  ].forEach(([s, l], i) => {
    w += rect(tx + 10 + s, ty + 32, l, 16, 3, {
      fill: A,
      op: i % 2 ? 0.55 : 0.75,
    });
    for (let k = 8; k < l - 4; k += 14)
      w += rect(tx + 10 + s + k, ty + 35, 8, 10, 1.5, {
        fill: "#0A1F0B",
        op: 0.55,
      });
  });
  for (let k = 0; k < 104; k++) {
    const h = 2 + Math.abs(Math.sin(k * 0.55) * 4 + Math.sin(k * 0.21) * 2.5);
    w += rect(tx + 12 + k * 5.1, ty + 60 - h / 2, 2.6, h, 1.2, {
      fill: C.blue,
      op: 0.75,
    });
  }
  w +=
    ln(tx + 300, ty + 2, tx + 300, ty + 70, { stroke: C.magenta, sw: 2 }) +
    pth(`M${tx + 293} ${ty - 6}h14v6l-7 6l-7 -6z`, { fill: C.magenta });
  return svg(
    [
      glowDef("glow", A, 0.2),
      linDef(
        "sky",
        [
          [0, C.green, 0.28],
          [0.6, C.cyan, 0.1],
          [1, "#080808", 1],
        ],
        0,
        1
      ),
    ],
    ell(200, 170, 200, 150, { fill: "url(#glow)" }) + w
  );
})();

/* ═══ 9 · YOUTUBE MANAGEMENT · the channel, the thumbnails, the trend ═══ */
art["youtube-management"] = (() => {
  const A = C.magenta;
  let w = win(32, 34, 576, 332);
  w += rect(48, 82, 544, 70, 10, { fill: "url(#banner)" });
  w +=
    circ(520, 104, 34, { fill: C.blue, op: 0.18 }) +
    circ(560, 128, 22, { fill: A, op: 0.25 });
  w +=
    circ(92, 160, 27, { fill: C.card2 }) +
    circ(92, 160, 22, { fill: "#1A0F1E", stroke: A, sw: 2.5 }) +
    playTri(94, 160, 16, A);
  w += bar(130, 160, 120, 9, C.ink, 0.9) + bar(130, 175, 76, 6, C.dim);
  w +=
    rect(460, 158, 92, 28, 14, { fill: A }) + bar(478, 169, 56, 6, "#200828");
  w += pth(
    "M570 166a6 6 0 0 1 12 0v6l3 4h-18l3 -4z M574 179a2.5 2.5 0 0 0 4 0",
    { stroke: C.ash, sw: 1.5 }
  );
  // tabs
  [52, 108, 164, 220].forEach(
    (tx, i) =>
      (w += bar(tx, 204, 40, 6, i === 0 ? C.ink : C.mute, i === 0 ? 0.85 : 1))
  );
  w += rect(52, 214, 40, 2.5, 1.25, { fill: A });
  w += ln(48, 220, 592, 220, { stroke: C.line, sw: 1 });
  // thumbnails
  const fills = ["t1", "t2", "t3", "t4"];
  for (let i = 0; i < 4; i++) {
    const tx = 52 + i * 136,
      ty = 236,
      hot = i === 1;
    w += rect(tx, ty, 124, 70, 8, {
      fill: `url(#${fills[i]})`,
      stroke: hot ? A : C.line,
      sw: hot ? 2 : 1,
    });
    w +=
      bar(tx + 10, ty + 12, 62, 10, C.ink, 0.92) +
      bar(tx + 10, ty + 26, 44, 10, C.ink, 0.92);
    w +=
      circ(tx + 96, ty + 34, 13, { fill: "#080808", op: 0.5 }) +
      playTri(tx + 97, ty + 34, 11, C.ink);
    w += rect(tx + 92, ty + 56, 26, 9, 4, { fill: "#080808", op: 0.75 });
    w +=
      bar(tx, ty + 80, 112 - (i % 2) * 18, 7, C.ink, 0.75) +
      bar(tx, ty + 93, 70, 5, C.dim);
    if (hot) w += upBadge(tx + 118, ty + 2, 11, A);
  }
  // trend card
  w += rect(300, 112, 136, 76, 12, { fill: C.card2, stroke: C.line });
  w += bar(314, 124, 52, 6, C.ash, 0.8);
  const pts = [
    [316, 174],
    [342, 166],
    [366, 170],
    [390, 152],
    [420, 136],
  ];
  w +=
    pth("M" + pts.map((p) => p.join(" ")).join("L"), { stroke: A, sw: 2.4 }) +
    circ(420, 136, 4.5, { fill: C.ink });
  return svg(
    [
      glowDef("glow", A, 0.2),
      linDef(
        "banner",
        [
          [0, C.magenta, 0.4],
          [0.6, C.blue, 0.18],
          [1, "#0B0B0B", 1],
        ],
        1,
        0
      ),
      linDef("t1", [
        [0, C.blue, 0.45],
        [1, "#101010", 1],
      ]),
      linDef("t2", [
        [0, C.magenta, 0.55],
        [1, "#140A18", 1],
      ]),
      linDef("t3", [
        [0, C.green, 0.35],
        [1, "#101010", 1],
      ]),
      linDef("t4", [
        [0, C.cyan, 0.35],
        [1, "#101010", 1],
      ]),
    ],
    ell(320, 260, 260, 130, { fill: "url(#glow)" }) + w
  );
})();

/* ════════════════════════════════════════════════════════════════════
   SECTION ARTWORK: two more per service, for the service page body.
   <slug>-challenge.svg : the problem, beside "Signs you need this"
   <slug>-process.svg   : the working method, beside the process intro
   Same canvas, palette and rules as above (no figures, people or logos).
   ════════════════════════════════════════════════════════════════════ */
const card = (x, y, w, h, o = {}) =>
  rect(x, y, w, h, o.rx ?? 14, {
    fill: o.fill ?? C.card2,
    stroke: o.stroke ?? C.line,
    sw: o.sw,
    sop: o.sop,
  });
const label = (x, y, w = 60) => bar(x, y, w, 6, C.ash, 0.8);
/** Issue marker: a magenta disc with an exclamation mark. */
const warn = (cx, cy, r = 8, color = C.magenta) =>
  circ(cx, cy, r, { fill: color }) +
  pth(`M${cx} ${cy - r * 0.48}v${r * 0.52}`, {
    stroke: "#080808",
    sw: Math.max(1.6, r * 0.24),
  }) +
  circ(cx, cy + r * 0.45, Math.max(1.1, r * 0.13), { fill: "#080808" });
const minus = (cx, cy, r, color) =>
  circ(cx, cy, r, { stroke: color, sw: 1.5 }) +
  ln(cx - r * 0.45, cy, cx + r * 0.45, cy, { stroke: color, sw: 1.8 });
const arrow = (x1, y1, x2, y2, color, sw = 1.8, o = {}) => {
  const a = Math.atan2(y2 - y1, x2 - x1),
    L = 7;
  const h = (d) =>
    `${(x2 - L * Math.cos(a + d)).toFixed(1)} ${(y2 - L * Math.sin(a + d)).toFixed(1)}`;
  return (
    pth(`M${x1} ${y1}L${x2} ${y2}`, {
      stroke: color,
      sw,
      dash: o.dash,
      sop: o.sop,
    }) +
    pth(`M${h(-0.5)}L${x2} ${y2}L${h(0.5)}`, { stroke: color, sw, sop: o.sop })
  );
};
/** Half-ring gauge: a track and a filled share (0..1), no figure. */
const gauge = (cx, cy, r, frac, color, sw = 8) => {
  const pt = (t) =>
    `${(cx - r * Math.cos(Math.PI * t)).toFixed(1)} ${(cy - r * Math.sin(Math.PI * t)).toFixed(1)}`;
  return (
    pth(`M${pt(0)}A${r} ${r} 0 0 1 ${pt(1)}`, { stroke: C.line, sw }) +
    pth(`M${pt(0)}A${r} ${r} 0 0 1 ${pt(frac)}`, { stroke: color, sw })
  );
};
const line = (pts) => "M" + pts.map((p) => p.join(" ")).join("L");
const areaUnder = (pts, base) =>
  `${line(pts)}L${pts[pts.length - 1][0]} ${base}L${pts[0][0]} ${base}Z`;
const clock = (cx, cy, r, color) =>
  circ(cx, cy, r, { stroke: color, sw: 1.6 }) +
  pth(`M${cx} ${cy - r * 0.55}V${cy}l${r * 0.4} ${r * 0.3}`, {
    stroke: color,
    sw: 1.6,
  });
const thumb = (x, y, w, h, fill, o = {}) =>
  rect(x, y, w, h, o.rx ?? 6, {
    fill,
    stroke: o.stroke,
    sw: o.sw,
    sop: o.sop,
  }) +
  (o.play === false
    ? ""
    : circ(x + w / 2, y + h / 2, Math.min(w, h) * 0.17, {
        fill: "#080808",
        op: 0.5,
      }) + playTri(x + w / 2 + 1, y + h / 2, Math.min(w, h) * 0.15, C.ink));
const hatchDef = (id, col = C.dim) =>
  `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#121212"/><rect width="2" height="6" fill="${col}"/></pattern>`;
const fade = (id, color, a0, a1 = 0, x2 = 0, y2 = 1) =>
  linDef(
    id,
    [
      [0, color, a0],
      [1, color, a1],
    ],
    x2,
    y2
  );

/* 1 · LOCAL SEO ─ challenge: a Business Profile with gaps ─────────── */
art["local-seo-gmb-optimization-challenge"] = (() => {
  const A = C.cyan;
  let p = card(40, 34, 336, 332, { rx: 16 });
  p += g(rect(40, 34, 336, 96, 0, { fill: "url(#cover)" }), { clip: "cover" });
  p += rect(60, 108, 48, 48, 10, { fill: C.card, stroke: C.edge });
  p += pin(84, 126, 11, A, C.card);
  p += bar(122, 140, 150, 9, C.ink, 0.9) + bar(122, 156, 84, 6, C.dim);
  for (let k = 0; k < 5; k++) p += star(66 + k * 15, 182, 6, C.line);
  p += bar(146, 179, 70, 6, C.dim);
  const acts = [
    (cx, cy) =>
      pth(
        `M${cx - 4} ${cy - 5}c1 4 4 7 8 9l2 -2l-3 -3l-2 1c-1 -1 -2 -2 -3 -3l1 -2l-3 -3z`,
        { stroke: A, sw: 1.4 }
      ),
    (cx, cy) =>
      pth(`M${cx - 5} ${cy + 5}l10 -10M${cx - 1} ${cy - 5}h6v6`, {
        stroke: A,
        sw: 1.6,
      }),
    (cx, cy) =>
      circ(cx, cy, 5.5, { stroke: A, sw: 1.4 }) +
      ln(cx - 5.5, cy, cx + 5.5, cy, { stroke: A, sw: 1.2 }) +
      ell(cx, cy, 2.5, 5.5, { stroke: A, sw: 1.2 }),
    (cx, cy) =>
      circ(cx - 3, cy, 2.2, { stroke: A, sw: 1.4 }) +
      circ(cx + 4, cy - 4, 2.2, { stroke: A, sw: 1.4 }) +
      circ(cx + 4, cy + 4, 2.2, { stroke: A, sw: 1.4 }),
  ];
  acts.forEach(
    (f, i) =>
      (p +=
        circ(78 + i * 52, 214, 15, { stroke: A, sop: 0.45 }) +
        f(78 + i * 52, 214))
  );
  const rows = [
    [clock, true],
    [(cx, cy, r, c) => pin(cx, cy - 2, 5, c, C.card2), false],
    [(cx, cy, r, c) => circ(cx, cy, 5, { stroke: c, sw: 1.4 }), true],
  ];
  rows.forEach(([icon, missing], i) => {
    const y = 250 + i * 30;
    p += icon(64, y, 6, C.ash);
    p += missing
      ? rect(80, y - 5, 170, 10, 5, { stroke: C.dim, dash: "4 4" }) +
        warn(266, y, 7)
      : bar(80, y - 3, 150, 7, C.mute);
  });
  [0, 1, 2].forEach(
    (i) =>
      (p += rect(60 + i * 46, 334, 38, 22, 5, { stroke: C.dim, dash: "3 3" }))
  );
  p += warn(206, 345, 7);
  // audit checklist
  let a = card(394, 58, 214, 290);
  a += label(412, 76, 70);
  a += gauge(501, 152, 46, 0.48, A, 9);
  a += bar(484, 140, 34, 8, C.ink, 0.7);
  const items = [true, false, true, false, false, true];
  items.forEach((okay, i) => {
    const y = 184 + i * 26;
    a += okay ? check(420, y, 7, "#080808", C.green) : warn(420, y, 7);
    a += bar(
      436,
      y - 3,
      [96, 120, 84, 110, 70, 104][i],
      6,
      okay ? C.mute : C.ash,
      okay ? 1 : 0.85
    );
  });
  return svg(
    [
      glowDef("glow", A, 0.18),
      linDef("cover", [
        [0, A, 0.22],
        [1, C.blue, 0.06],
      ]),
      clipDef("cover", 41, 35, 334, 95, 15),
    ],
    ell(210, 200, 180, 160, { fill: "url(#glow)" }) + p + a
  );
})();

/* 1 · LOCAL SEO ─ process: the local visibility grid + citations ─────── */
art["local-seo-gmb-optimization-process"] = (() => {
  const A = C.cyan;
  let m = rect(34, 40, 364, 320, 16, { fill: "#0F0F0F" });
  const roads = [
    pth("M34 172 L398 150", { stroke: "#1A1A1A", sw: 12 }),
    pth("M190 40 L222 360", { stroke: "#1A1A1A", sw: 12 }),
    pth("M34 300 C150 280 260 320 398 286", { stroke: "#171717", sw: 9 }),
  ].join("");
  m += g(roads, { clip: "gmap" });
  const n = 7,
    cx = 216,
    cy = 200,
    step = 44;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = cx + (j - 3) * step,
        y = cy + (i - 3) * step;
      const d = Math.hypot(i - 3, j - 3);
      const s = Math.max(0.1, 1 - d / 3.6);
      if (i === 3 && j === 3) continue;
      m += circ(x, y, 13, {
        fill: A,
        fop: s * 0.85,
        stroke: A,
        sop: 0.15 + s * 0.5,
      });
    }
  m +=
    circ(cx, cy, 20, { stroke: A, sop: 0.5 }) +
    pin(cx, cy - 4, 14, A, "#0F0F0F");
  m += rect(34, 40, 364, 320, 16, { stroke: C.line });
  // citations
  let c = card(414, 40, 194, 320);
  c += label(430, 58, 62);
  [
    [C.ash, (x, y) => pin(x, y - 1, 5, C.ink, C.card2)],
    [
      C.ash,
      (x, y) =>
        pth(
          `M${x - 4} ${y - 5}c1 4 3 6 8 9l2 -2l-3 -3l-2 1c-1 -1 -2 -2 -3 -3l1 -2l-3 -3z`,
          { stroke: C.ink, sw: 1.3 }
        ),
    ],
    [C.ash, (x, y) => circ(x, y, 5, { stroke: C.ink, sw: 1.3 })],
  ].forEach(([, ic], i) => {
    c += rect(430 + i * 56, 76, 46, 30, 8, { fill: C.card3, stroke: C.line });
    c += ic(446 + i * 56, 91) + check(466 + i * 56, 91, 6, "#080808", C.green);
  });
  c += ln(430, 120, 592, 120, { stroke: C.line, sw: 1 });
  for (let i = 0; i < 7; i++) {
    const y = 140 + i * 30;
    c += rect(430, y - 9, 18, 18, 5, { fill: [C.dim, C.mute, C.edge][i % 3] });
    c += bar(458, y - 3, [92, 70, 104, 80, 96, 64, 88][i], 6, C.mute);
    c +=
      i === 6
        ? pth(`M${582} ${y - 7}A7 7 0 1 1 ${575} ${y}`, { stroke: A, sw: 2 })
        : check(582, y, 7, "#080808", C.green);
  }
  return svg(
    [glowDef("glow", A, 0.22), clipDef("gmap", 34, 40, 364, 320, 16)],
    ell(216, 200, 190, 170, { fill: "url(#glow)" }) + m + c
  );
})();

/* 2 · SOCIAL MEDIA MANAGEMENT ─ challenge: irregular posting, unanswered inboxes ─ */
art["social-media-management-challenge"] = (() => {
  const A = C.green;
  let s = "";
  const pattern = [
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    [0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  ];
  pattern.forEach((days, r) => {
    const y = 44 + r * 106;
    s += card(36, y, 372, 92);
    s +=
      circ(66, y + 30, 14, { stroke: [C.ash, C.mute, C.dim][r], sw: 2 }) +
      circ(66, y + 30, 8, { fill: C.card3 });
    s += bar(92, y + 22, 96, 7, C.ink, 0.8) + bar(92, y + 34, 56, 5, C.dim);
    s +=
      bubble(372, y + 30, 9, { stroke: C.ash, sw: 1.5 }) +
      circ(382, y + 20, 5, { fill: C.magenta });
    days.forEach(
      (on, d) =>
        (s += rect(
          54 + d * 23,
          y + 58,
          17,
          17,
          4,
          on ? { fill: A, op: 0.75 } : { stroke: C.line, dash: "3 3" }
        ))
    );
  });
  // the feed that results: mismatched tiles and gaps
  let f = rect(428, 36, 180, 328, 24, { fill: C.card2, stroke: C.edge });
  f +=
    circ(452, 66, 10, { stroke: C.mute, sw: 2 }) +
    bar(470, 60, 64, 6, C.ink, 0.75) +
    bar(470, 71, 40, 5, C.dim);
  const tiles = [
    C.green,
    null,
    C.blue,
    null,
    "#5A5A5A",
    C.magenta,
    C.cyan,
    null,
    null,
    "#6B4F2A",
    null,
    C.green,
  ];
  tiles.forEach((col, i) => {
    const x = 440 + (i % 3) * 52,
      y = 92 + Math.floor(i / 3) * 62;
    s += col
      ? rect(x, y, 48, 58, 4, {
          fill: col,
          op: col.startsWith("#5") || col.startsWith("#6") ? 0.6 : 0.3,
        })
      : rect(x, y, 48, 58, 4, { stroke: C.dim, dash: "3 3" });
  });
  return svg(
    [glowDef("glow", A, 0.16)],
    ell(220, 200, 200, 170, { fill: "url(#glow)" }) + f + s
  );
})();

/* 2 · SOCIAL MEDIA MANAGEMENT ─ process: draft → approved → scheduled → live ─ */
art["social-media-management-process"] = (() => {
  const A = C.green;
  let s = card(36, 34, 568, 92);
  const icons = [
    (x, y, c) =>
      pth(`M${x - 5} ${y + 6}l2 -6l7 -7l4 4l-7 7z`, { stroke: c, sw: 1.6 }),
    (x, y, c) =>
      ell(x, y, 7, 4.5, { stroke: c, sw: 1.5 }) + circ(x, y, 2, { fill: c }),
    (x, y, c) => pth(`M${x - 5} ${y}l3.5 3.5l6.5 -7`, { stroke: c, sw: 2 }),
    (x, y, c) => clock(x, y, 6.5, c),
    (x, y, c) => send(x, y, 6.5, { stroke: c, sw: 1.5 }),
  ];
  icons.forEach((ic, i) => {
    const x = 92 + i * 114,
      done = i < 4;
    if (i)
      s += ln(x - 114 + 22, 80, x - 22, 80, {
        stroke: done ? A : C.dim,
        sw: 2,
        sop: done ? 0.7 : 1,
      });
    s += circ(
      x,
      80,
      20,
      done
        ? { fill: "#122612", stroke: A, sw: 1.8 }
        : { stroke: A, sw: 1.8, dash: "4 4" }
    );
    s += ic(x, 80, done ? A : C.ash);
    s += bar(x - 20, 106, 40, 5, done ? C.mute : C.dim);
  });
  // the scheduled queue
  let q = card(36, 142, 568, 224);
  q += label(54, 160, 74);
  const st = [
    [A, 0.9],
    [A, 0.9],
    [C.cyan, 0.8],
    [C.dim, 1],
  ];
  for (let i = 0; i < 4; i++) {
    const y = 184 + i * 44;
    q += rect(54, y, 30, 30, 6, {
      fill: [C.green, C.cyan, C.magenta, C.blue][i],
      op: 0.32,
    });
    q +=
      bar(96, y + 6, [210, 170, 240, 150][i], 7, C.ink, 0.75) +
      bar(96, y + 19, [140, 120, 160, 100][i], 5, C.dim);
    q += clock(392, y + 15, 7, C.ash) + bar(406, y + 12, 54, 6, C.mute);
    q +=
      rect(500, y + 5, 84, 20, 10, {
        fill: st[i][0],
        fop: 0.14,
        stroke: st[i][0],
        sop: 0.7,
      }) + bar(516, y + 12, 52, 6, st[i][0], st[i][1]);
  }
  return svg(
    [glowDef("glow", A, 0.16)],
    ell(320, 200, 280, 170, { fill: "url(#glow)" }) + s + q
  );
})();

/* 3 · SOCIAL MEDIA MARKETING ─ challenge: boosted to everyone, reaching few ─ */
art["social-media-marketing-challenge"] = (() => {
  const A = C.cyan;
  let p = card(36, 70, 196, 260);
  p +=
    circ(60, 96, 10, { stroke: C.mute, sw: 2 }) +
    bar(78, 90, 80, 6, C.ink, 0.75) +
    bar(78, 101, 48, 5, C.dim);
  p += rect(50, 120, 168, 120, 8, { fill: "#1C1C1C" });
  p += pth(
    "M50 226l40 -40l26 24l20 -14l82 50v4a8 8 0 0 1 -8 8h-152a8 8 0 0 1 -8 -8z",
    { fill: "#262626" }
  );
  p += rect(50, 256, 168, 34, 17, { fill: C.mute });
  p +=
    pth("M84 266v14l10 -4h8l8 6v-24l-8 6h-8z", { fill: "#141414" }) +
    bar(122, 270, 60, 6, "#141414");
  p += bar(50, 304, 120, 5, C.line);
  // the spray into a broad audience
  const field = [440, 200];
  p += ell(field[0], field[1], 158, 150, { stroke: C.line, dash: "4 6" });
  [-0.32, 0, 0.32].forEach(
    (d) =>
      (p += arrow(
        238,
        200,
        238 + 64 * Math.cos(d),
        200 + 64 * Math.sin(d),
        C.mute,
        1.6,
        { dash: "3 4" }
      ))
  );
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 120; k++) {
    const a = rnd() * Math.PI * 2,
      r = Math.sqrt(rnd()) * 0.92;
    const x = field[0] + Math.cos(a) * r * 150,
      y = field[1] + Math.sin(a) * r * 140;
    const hit = k % 13 === 0;
    p += circ(x.toFixed(1), y.toFixed(1), hit ? 4.5 : 3, {
      fill: hit ? A : C.dim,
    });
  }
  // targeting left unset
  let t = card(330, 300, 220, 52, { rx: 12 });
  t +=
    pin(354, 322, 6, C.mute, C.card2) +
    rect(366, 316, 44, 12, 6, { stroke: C.dim, dash: "3 3" });
  t +=
    circ(432, 322, 6, { stroke: C.mute, sw: 1.4 }) +
    rect(444, 316, 44, 12, 6, { stroke: C.dim, dash: "3 3" });
  t += warn(526, 326, 8);
  return svg(
    [glowDef("glow", A, 0.14)],
    ell(440, 200, 180, 160, { fill: "url(#glow)" }) + p + t
  );
})();

/* 3 · SOCIAL MEDIA MARKETING ─ process: campaign → audiences → creatives, tested ─ */
art["social-media-marketing-process"] = (() => {
  const A = C.cyan;
  let s = card(220, 30, 200, 78, { rx: 14 });
  s +=
    circ(250, 69, 15, { stroke: A, sw: 2 }) +
    circ(250, 69, 8, { stroke: A, sw: 2 }) +
    circ(250, 69, 2.5, { fill: A });
  s +=
    bar(276, 58, 96, 8, C.ink, 0.85) +
    bar(276, 74, 120, 4, C.line) +
    bar(276, 74, 74, 4, A, 0.9) +
    circ(350, 76, 5, { fill: C.ink });
  const sets = [100, 320, 540];
  const cols = [C.cyan, C.blue, C.magenta];
  sets.forEach((x, i) => {
    s += pth(`M320 108C320 132 ${x} 128 ${x} 148`, { stroke: C.edge, sw: 1.5 });
    s += card(x - 82, 148, 164, 62, { rx: 12 });
    [0, 1, 2].forEach(
      (k) =>
        (s += circ(x - 58 + k * 13, 172, 7, {
          fill: cols[i],
          op: 0.35 + k * 0.2,
          stroke: "#141414",
          sw: 1.5,
        }))
    );
    s += bar(x - 18, 166, 70, 6, C.ink, 0.75) + bar(x - 18, 178, 46, 5, C.dim);
    [-38, 38].forEach((dx, k) => {
      const tx = x + dx;
      s += pth(`M${x} 210L${tx} 238`, { stroke: C.edge, sw: 1.4 });
      const win = i === 1 && k === 0;
      s += rect(tx - 32, 238, 64, 96, 8, {
        fill: `url(#cr${i})`,
        stroke: win ? A : C.line,
        sw: win ? 2 : 1,
        op: i === 1 && k === 1 ? 0.45 : 1,
      });
      s +=
        bar(tx - 22, 252, 36, 6, C.ink, 0.85) +
        bar(tx - 22, 262, 26, 5, C.ink, 0.6) +
        rect(tx - 22, 312, 44, 12, 6, { fill: cols[i], op: 0.7 });
      s += txt(tx + 24, 252, k ? "B" : "A", {
        size: 10,
        weight: 800,
        fill: C.ash,
        anchor: "end",
      });
      if (win) s += check(tx + 30, 240, 10, "#080808", C.green);
    });
  });
  return svg(
    [
      glowDef("glow", A, 0.16),
      ...cols.map((c, i) =>
        linDef(
          `cr${i}`,
          [
            [0, c, 0.35],
            [1, "#121212", 1],
          ],
          0,
          1
        )
      ),
    ],
    ell(320, 210, 260, 160, { fill: "url(#glow)" }) + s
  );
})();

/* 4 · SEO ─ challenge: what a crawl finds ────────────────────────────── */
art["search-engine-optimization-challenge"] = (() => {
  const A = C.blue;
  let s = card(32, 34, 380, 332);
  s += label(50, 52, 70);
  const nodes = {
    home: [222, 96],
    c1: [110, 176],
    c2: [222, 176],
    c3: [334, 176],
  };
  const pages = [
    [70, 266],
    [140, 266],
    [196, 266],
    [252, 266],
    [306, 266],
    [370, 266],
  ];
  const parent = ["c1", "c1", "c2", "c2", "c3", "c3"];
  ["c1", "c2", "c3"].forEach(
    (k) =>
      (s += pth(`M${nodes.home.join(" ")}L${nodes[k].join(" ")}`, {
        stroke: C.edge,
        sw: 1.5,
      }))
  );
  pages.forEach(
    (p, i) =>
      (s += pth(`M${nodes[parent[i]].join(" ")}L${p.join(" ")}`, {
        stroke: C.edge,
        sw: 1.5,
      }))
  );
  const node = (x, y, w, h, o = {}) =>
    rect(x - w / 2, y - h / 2, w, h, 7, {
      fill: o.fill ?? C.card3,
      stroke: o.stroke ?? C.edge,
      dash: o.dash,
    }) + bar(x - w / 2 + 10, y - 3, w - 20, 6, o.bar ?? C.mute);
  s += node(...nodes.home, 76, 34, { stroke: A, bar: A });
  ["c1", "c2", "c3"].forEach((k) => (s += node(...nodes[k], 64, 30)));
  pages.forEach(([x, y]) => (s += node(x, y, 48, 28)));
  s += warn(122, 254, 8) + warn(278, 254, 8) + warn(352, 164, 8);
  // an orphan page nobody links to
  s +=
    node(372, 332, 52, 26, { dash: "4 4", stroke: C.dim, bar: C.dim }) +
    warn(396, 320, 8);
  // speed + issues
  let r = card(428, 34, 180, 160);
  r += label(444, 52, 58);
  [
    [C.magenta, 0.28],
    [C.blue, 0.55],
    [C.green, 0.86],
  ].forEach(
    ([c, f], i) =>
      (r +=
        gauge(470 + i * 54, 146, 20, f, c, 7) +
        bar(458 + i * 54, 156, 24, 5, C.dim))
  );
  r += bar(444, 86, 120, 6, C.mute);
  let l = card(428, 208, 180, 158);
  l += label(444, 226, 50);
  for (let i = 0; i < 4; i++)
    l +=
      warn(452, 256 + i * 28, 7) +
      bar(468, 253 + i * 28, [100, 80, 112, 70][i], 6, C.mute);
  return svg(
    [glowDef("glow", A, 0.18)],
    ell(220, 200, 200, 170, { fill: "url(#glow)" }) + s + r + l
  );
})();

/* 4 · SEO ─ process: organic traffic, pages and positions ────────────── */
art["search-engine-optimization-process"] = (() => {
  const A = C.blue;
  let s = card(32, 30, 576, 340);
  s += label(52, 50, 92);
  [0, 1, 2].forEach(
    (i) =>
      (s += rect(
        440 + i * 54,
        44,
        46,
        18,
        9,
        i === 2
          ? { fill: A, fop: 0.16, stroke: A, sop: 0.7 }
          : { stroke: C.line }
      ))
  );
  for (let i = 0; i < 4; i++)
    s += ln(52, 92 + i * 40, 588, 92 + i * 40, {
      stroke: "#1A1A1A",
      sw: 1,
      dash: "3 6",
    });
  const pts = [
    [52, 206],
    [110, 202],
    [160, 208],
    [214, 196],
    [262, 184],
    [316, 176],
    [364, 152],
    [420, 138],
    [474, 118],
    [530, 98],
    [588, 84],
  ];
  s +=
    pth(areaUnder(pts, 214), { fill: "url(#traffic)" }) +
    pth(line(pts), { stroke: A, sw: 3 });
  s +=
    ln(262, 84, 262, 214, { stroke: C.green, sw: 1.4, dash: "4 4" }) +
    check(262, 78, 8, "#080808", C.green);
  s +=
    circ(588, 84, 5.5, { fill: C.ink }) +
    circ(588, 84, 12, { stroke: A, sop: 0.4 });
  s += ln(52, 214, 588, 214, { stroke: C.line, sw: 1 });
  // landing pages + keyword movement
  s += label(52, 236, 70);
  for (let i = 0; i < 4; i++)
    s +=
      bar(52, 256 + i * 26, 110, 6, C.mute) +
      bar(176, 256 + i * 26, [130, 96, 74, 52][i], 8, A, 0.85 - i * 0.12);
  s += ln(340, 232, 340, 352, { stroke: C.line, sw: 1 });
  s += label(362, 236, 80);
  for (let i = 0; i < 4; i++) {
    const y = 260 + i * 26;
    s +=
      magnifier(368, y, 4, C.mute) +
      bar(382, y - 3, [110, 92, 120, 80][i], 6, C.mute);
    s +=
      i === 3
        ? bar(552, y - 2, 18, 4, C.dim)
        : pth(
            `M${560} ${y + 5}V${y - 5}M${555} ${y}L${560} ${y - 5}L${565} ${y}`,
            { stroke: C.green, sw: 2 }
          );
  }
  return svg(
    [glowDef("glow", A, 0.16), fade("traffic", A, 0.3)],
    ell(320, 160, 280, 150, { fill: "url(#glow)" }) + s
  );
})();

/* 5 · SEM ─ challenge: where the budget leaks ─────────────────────────── */
art["search-engine-marketing-challenge"] = (() => {
  const A = C.magenta;
  let s = card(32, 34, 392, 332);
  s += label(50, 52, 90) + bar(330, 52, 70, 6, C.dim);
  const rows = [true, false, true, false, false, true, false];
  rows.forEach((good, i) => {
    const y = 88 + i * 38;
    s += ln(48, y + 19, 408, y + 19, { stroke: "#1C1C1C", sw: 1 });
    s += magnifier(58, y, 4.5, good ? C.ash : C.dim);
    const w = [150, 128, 168, 110, 140, 124, 96][i];
    s += bar(74, y - 3, w, 7, good ? C.ink : C.mute, good ? 0.8 : 1);
    if (!good)
      s += ln(70, y + 0.5, 78 + w, y + 0.5, { stroke: C.ash, sw: 1.4 });
    const spend = [62, 48, 80, 54, 70, 40, 36][i];
    s += rect(
      320,
      y - 5,
      spend,
      10,
      5,
      good ? { fill: A, op: 0.9 } : { fill: "url(#hatch)" }
    );
    s += good ? check(298, y, 7, "#080808", C.green) : minus(298, y, 7, C.ash);
  });
  // where the money went
  let d = card(440, 34, 168, 332);
  d += label(456, 52, 64);
  const R = 50,
    cx = 524,
    cy = 150,
    frac = 0.42;
  const pt = (t) =>
    `${(cx + R * Math.sin(2 * Math.PI * t)).toFixed(1)} ${(cy - R * Math.cos(2 * Math.PI * t)).toFixed(1)}`;
  d += circ(cx, cy, R, { stroke: "url(#hatch)", sw: 18 });
  d += pth(`M${pt(0)}A${R} ${R} 0 0 1 ${pt(frac)}`, {
    stroke: A,
    sw: 18,
    cap: "butt",
  });
  d += rect(456, 228, 14, 14, 3, { fill: A }) + bar(478, 232, 90, 6, C.mute);
  d +=
    rect(456, 256, 14, 14, 3, { fill: "url(#hatch)" }) +
    bar(478, 260, 76, 6, C.mute);
  d += warn(524, 316, 13);
  return svg(
    [glowDef("glow", A, 0.14), hatchDef("hatch")],
    ell(230, 200, 220, 170, { fill: "url(#glow)" }) + s + d
  );
})();

/* 5 · SEM ─ process: conversions tracked, budget follows them ─────────── */
art["search-engine-marketing-process"] = (() => {
  const A = C.magenta;
  let s = "";
  const kpi = [
    (x, y) =>
      pth(
        `M${x - 5} ${y - 6}c1 5 5 9 10 11l2 -2l-3 -3l-2 1c-2 -1 -3 -3 -4 -4l1 -2l-3 -3z`,
        { stroke: A, sw: 1.5 }
      ),
    (x, y) =>
      rect(x - 6, y - 7, 12, 14, 2, { stroke: A, sw: 1.5 }) +
      ln(x - 3, y - 2, x + 3, y - 2, { stroke: A, sw: 1.3 }) +
      ln(x - 3, y + 2, x + 2, y + 2, { stroke: A, sw: 1.3 }),
    (x, y) =>
      pth(`M${x - 8} ${y - 6}h3l3 9h8l2 -6h-11`, { stroke: A, sw: 1.5 }) +
      circ(x - 1, y + 6, 1.6, { fill: A }) +
      circ(x + 6, y + 6, 1.6, { fill: A }),
  ];
  kpi.forEach((ic, i) => {
    const x = 32 + i * 196;
    s += card(x, 30, 180, 72, { rx: 12 });
    s +=
      circ(x + 30, 66, 17, { fill: "#1E0F23", stroke: A, sop: 0.6 }) +
      ic(x + 30, 66);
    s +=
      bar(x + 58, 56, 64, 9, C.ink, 0.85) +
      bar(x + 58, 72, 44, 5, C.dim) +
      check(x + 156, 50, 7, "#080808", C.green);
  });
  let c = card(32, 118, 348, 252);
  c += label(50, 136, 84);
  for (let i = 0; i < 4; i++)
    c += ln(50, 176 + i * 42, 362, 176 + i * 42, {
      stroke: "#1A1A1A",
      sw: 1,
      dash: "3 6",
    });
  const pts = [
    [50, 300],
    [94, 292],
    [138, 296],
    [182, 270],
    [226, 262],
    [270, 228],
    [314, 214],
    [362, 182],
  ];
  c +=
    pth(areaUnder(pts, 342), { fill: "url(#conv)" }) +
    pth(line(pts), { stroke: A, sw: 3 });
  pts.forEach(
    ([x, y], i) => (c += i % 2 ? circ(x, y, 3.5, { fill: C.ink }) : "")
  );
  // budget follows conversions
  let b = card(396, 118, 212, 252);
  b += label(412, 136, 72);
  [
    [A, 150, 1],
    [C.mute, 96, 0.6],
    [C.dim, 54, 0.6],
  ].forEach(([col, w, op], i) => {
    const y = 176 + i * 54;
    b +=
      bar(412, y, 64, 6, C.mute) +
      rect(412, y + 14, 176, 14, 7, { fill: "#1C1C1C" }) +
      rect(412, y + 14, w, 14, 7, { fill: col, op });
  });
  b += arrow(580, 296, 580, 196, C.green, 2);
  return svg(
    [glowDef("glow", A, 0.14), fade("conv", A, 0.3)],
    ell(320, 220, 280, 160, { fill: "url(#glow)" }) + s + c + b
  );
})();

/* 6 · GRAPHIC DESIGN ─ challenge: assets that don't look like one brand ─ */
art["graphic-designing-challenge"] = (() => {
  const A = C.cyan;
  const messy = [
    [70, 70, -8, "#3A5A3A", 0.9, 14],
    [170, 96, 6, "#6B4F2A", 0.7, 6],
    [84, 200, 5, "#3A3A5A", 0.9, 10],
    [186, 222, -6, "#5A2A3A", 0.8, 18],
    [124, 300, -3, "#4A4A4A", 0.9, 8],
  ];
  let m = "";
  messy.forEach(([x, y, rot, col, op, h], i) => {
    m += g(
      rect(x, y, 96, 76, 6, { fill: col, op, stroke: C.edge }) +
        bar(x + 10, y + 14, 60 - i * 6, h, C.ink, 0.6) +
        bar(x + 10, y + 22 + h, 40, 5, C.ink, 0.35),
      { tf: `rotate(${rot} ${x + 48} ${y + 38})` }
    );
  });
  m += warn(254, 92, 10);
  m += arrow(300, 210, 352, 210, A, 2.2);
  // the same set, made consistent
  let c = card(372, 50, 240, 300);
  c += label(390, 68, 72);
  for (let i = 0; i < 4; i++) {
    const x = 390 + (i % 2) * 108,
      y = 92 + Math.floor(i / 2) * 124;
    c += rect(x, y, 96, 110, 8, { fill: "#0B1414", stroke: A, sop: 0.5 });
    c +=
      rect(x + 10, y + 12, 16, 16, 4, { fill: A }) +
      bar(x + 10, y + 40, 66, 9, C.ink, 0.9) +
      bar(x + 10, y + 54, 46, 9, C.ink, 0.9);
    c +=
      bar(x + 10, y + 76, 56, 5, C.ash, 0.7) +
      rect(x + 10, y + 88, 34, 10, 5, {
        fill: [C.cyan, C.green, C.blue, C.magenta][i],
        op: 0.85,
      });
  }
  c += check(594, 64, 10, "#080808", C.green);
  return svg(
    [glowDef("glow", A, 0.16)],
    ell(490, 200, 160, 170, { fill: "url(#glow)" }) + m + c
  );
})();

/* 6 · GRAPHIC DESIGN ─ process: the brand identity board ─────────────── */
art["graphic-designing-process"] = (() => {
  const A = C.cyan;
  let s = card(28, 28, 584, 344, { rx: 16 });
  // logo lockups, dark and light
  const mark = (cx, cy, r, fill) =>
    pth(
      `M${cx} ${cy - r}Q${cx + r * 0.2} ${cy - r * 0.2} ${cx + r} ${cy}Q${cx + r * 0.2} ${cy + r * 0.2} ${cx} ${cy + r}Q${cx - r * 0.2} ${cy + r * 0.2} ${cx - r} ${cy}Q${cx - r * 0.2} ${cy - r * 0.2} ${cx} ${cy - r}Z`,
      { fill }
    );
  s += rect(46, 46, 264, 120, 10, { fill: "#0B0B0B", stroke: C.line });
  s +=
    mark(96, 106, 26, "url(#mk)") +
    bar(134, 94, 120, 12, C.ink, 0.92) +
    bar(134, 114, 80, 7, C.ash, 0.8);
  s += rect(46, 178, 128, 72, 10, { fill: C.ink });
  s += mark(80, 214, 18, "url(#mk)") + bar(104, 208, 54, 9, "#111", 0.9);
  s += rect(182, 178, 128, 72, 10, { fill: A });
  s += mark(216, 214, 18, "#0B0B0B") + bar(240, 208, 54, 9, "#0B0B0B", 0.9);
  // palette
  [C.cyan, C.green, C.blue, C.magenta, C.ink].forEach(
    (col, i) =>
      (s +=
        rect(330 + i * 54, 46, 46, 76, 8, { fill: col }) +
        bar(330 + i * 54, 130, 34, 5, C.dim))
  );
  // type
  s += rect(330, 150, 262, 100, 10, { fill: "#0B0B0B", stroke: C.line });
  s += txt(348, 226, "Aa", { size: 62, weight: 800, fill: C.ink });
  s +=
    bar(450, 178, 120, 10, C.ink, 0.85) +
    bar(450, 198, 96, 8, C.mute) +
    bar(450, 214, 110, 6, C.dim) +
    bar(450, 228, 84, 6, C.dim);
  // applications: card, post, story
  s += rect(46, 270, 140, 84, 8, { fill: "#101010", stroke: C.edge });
  s +=
    mark(70, 296, 12, A) +
    bar(90, 290, 70, 7, C.ink, 0.85) +
    bar(60, 326, 96, 5, C.ash, 0.6) +
    bar(60, 338, 70, 5, C.ash, 0.4);
  s +=
    rect(202, 266, 92, 92, 8, { fill: "url(#post)", stroke: A, sop: 0.5 }) +
    bar(214, 300, 56, 9, C.ink, 0.92) +
    bar(214, 314, 40, 9, C.ink, 0.92) +
    rect(214, 334, 30, 10, 5, { fill: A });
  s +=
    rect(310, 262, 56, 100, 8, { fill: "url(#post)", stroke: A, sop: 0.5 }) +
    bar(318, 300, 38, 7, C.ink, 0.92) +
    bar(318, 312, 26, 7, C.ink, 0.92) +
    mark(338, 280, 7, A);
  s += rect(382, 270, 210, 84, 8, { fill: "#101010", stroke: C.edge });
  for (let i = 0; i < 3; i++)
    s += rect(396 + i * 64, 284, 54, 56, 6, {
      fill: [C.cyan, C.blue, C.magenta][i],
      op: 0.22,
      stroke: [C.cyan, C.blue, C.magenta][i],
      sop: 0.5,
    });
  return svg(
    [
      glowDef("glow", A, 0.14),
      linDef("mk", [
        [0, C.cyan],
        [0.55, C.blue],
        [1, C.magenta],
      ]),
      linDef(
        "post",
        [
          [0, A, 0.3],
          [1, "#0B0B0B", 1],
        ],
        0,
        1
      ),
    ],
    ell(320, 200, 300, 180, { fill: "url(#glow)" }) + s
  );
})();

/* 7 · WEBSITE DEVELOPMENT ─ challenge: slow on a phone, unclear what to do ─ */
art["website-development-challenge"] = (() => {
  const A = C.blue;
  let p = rect(40, 34, 176, 332, 26, { fill: C.card2, stroke: C.edge });
  p += bar(108, 46, 40, 5, C.dim);
  p += rect(56, 70, 144, 14, 7, { fill: "#1C1C1C" });
  p +=
    rect(56, 98, 144, 86, 8, { fill: "#1A1A1A" }) +
    bar(56, 196, 120, 9, "#1E1E1E") +
    bar(56, 212, 90, 9, "#1E1E1E") +
    bar(56, 234, 144, 6, "#1A1A1A") +
    bar(56, 246, 128, 6, "#1A1A1A");
  p += rect(56, 268, 144, 60, 8, { fill: "#171717" });
  p +=
    circ(128, 141, 18, { stroke: C.line, sw: 3 }) +
    pth("M128 123A18 18 0 0 1 146 141", { stroke: A, sw: 3 });
  p +=
    rect(56, 336, 144, 16, 8, { stroke: C.dim, dash: "4 4" }) +
    warn(206, 336, 8);
  // load waterfall: what the page waits for
  let w = card(236, 34, 372, 196);
  w += label(254, 52, 78);
  const reqs = [
    [0, 60, C.mute],
    [20, 150, C.magenta],
    [40, 70, C.mute],
    [64, 190, C.magenta],
    [90, 54, C.mute],
    [120, 110, C.mute],
    [150, 230, C.magenta],
  ];
  reqs.forEach(([start, len, col], i) => {
    const y = 78 + i * 20;
    w +=
      bar(254, y, 54, 5, C.dim) +
      rect(322 + start, y - 2, Math.min(len, 270 - start), 9, 4.5, {
        fill: col,
        op: col === C.magenta ? 0.85 : 1,
      });
  });
  w += ln(322, 70, 322, 222, { stroke: C.line, sw: 1 });
  // performance
  let g2 = card(236, 246, 180, 120);
  g2 += label(252, 264, 70) + gauge(326, 340, 38, 0.22, C.magenta, 9);
  let u = card(430, 246, 178, 120);
  u += label(446, 264, 60);
  for (let i = 0; i < 3; i++)
    u +=
      warn(456, 296 + i * 22, 7) +
      bar(472, 293 + i * 22, [100, 84, 112][i], 6, C.mute);
  return svg(
    [glowDef("glow", A, 0.14)],
    ell(320, 200, 290, 170, { fill: "url(#glow)" }) + p + w + g2 + u
  );
})();

/* 7 · WEBSITE DEVELOPMENT ─ process: built in code, from a component system ─ */
art["website-development-process"] = (() => {
  const A = C.blue;
  let e = card(28, 28, 392, 344, { rx: 16, fill: "#0E0E0E" });
  [0, 1, 2].forEach((i) => (e += circ(48 + i * 14, 46, 4, { fill: C.dim })));
  e += ln(28, 62, 420, 62, { stroke: C.line, sw: 1 });
  e +=
    rect(28, 62, 92, 210, 0, { fill: "#121212" }) +
    ln(120, 62, 120, 272, { stroke: C.line, sw: 1 });
  for (let i = 0; i < 7; i++) {
    const y = 82 + i * 24,
      folder = i === 0 || i === 3;
    e +=
      (folder
        ? pth(`M${42} ${y - 4}h5l2 2h7v8h-14z`, { fill: A, op: 0.7 })
        : rect(46, y - 4, 9, 11, 2, { stroke: C.ash, sw: 1.2 })) +
      bar(
        62 + (folder ? 0 : 6),
        y - 1,
        [44, 36, 40, 46, 30, 38, 34][i],
        5,
        i === 2 ? C.ink : C.mute,
        i === 2 ? 0.8 : 1
      );
  }
  const code = [
    [
      0,
      [
        [C.magenta, 40],
        [C.blue, 52],
        [C.green, 64],
      ],
    ],
    [
      16,
      [
        [C.blue, 48],
        [C.ink, 90],
      ],
    ],
    [
      32,
      [
        [C.magenta, 30],
        [C.green, 96],
      ],
    ],
    [
      32,
      [
        [C.cyan, 60],
        [C.mute, 70],
      ],
    ],
    [
      16,
      [
        [C.blue, 48],
        [C.ink, 60],
        [C.mute, 40],
      ],
    ],
    [0, [[C.magenta, 44]]],
    [0, [[C.mute, 120]]],
    [
      16,
      [
        [C.cyan, 56],
        [C.green, 80],
      ],
    ],
  ];
  code.forEach(([ind, toks], i) => {
    let x = 160 + ind;
    e += bar(134, 80 + i * 22, 12, 5, C.line);
    toks.forEach(
      ([col, w]) => (
        (e += bar(x, 80 + i * 22, w, 7, col, col === C.ink ? 0.7 : 0.8)),
        (x += w + 8)
      )
    );
  });
  e +=
    g(rect(28, 272, 392, 100, 0, { fill: "#0B0B0B" }), { clip: "term" }) +
    ln(28, 272, 420, 272, { stroke: C.line, sw: 1 });
  for (let i = 0; i < 3; i++)
    e +=
      check(52, 296 + i * 22, 7, "#080808", C.green) +
      bar(68, 293 + i * 22, [130, 100, 150][i], 6, C.mute);
  e += bar(52, 360, 8, 3, C.ink);
  // component system
  let c = card(436, 28, 176, 220);
  c += label(452, 46, 74);
  c +=
    rect(452, 68, 70, 24, 12, { fill: A }) +
    rect(530, 68, 66, 24, 12, { stroke: C.dim });
  c +=
    rect(452, 104, 144, 28, 7, { fill: C.card, stroke: C.edge }) +
    bar(462, 115, 70, 6, C.mute);
  c +=
    rect(452, 146, 34, 18, 9, { fill: A, op: 0.85 }) +
    circ(477, 155, 6.5, { fill: C.ink });
  c +=
    rect(500, 146, 18, 18, 4, { fill: A, op: 0.85 }) +
    pth("M504 155l3 3l7 -7", { stroke: "#081422", sw: 2 });
  [C.blue, C.cyan, C.green, C.magenta, C.ink].forEach(
    (col, i) => (c += circ(462 + i * 27, 194, 9, { fill: col }))
  );
  c += bar(452, 222, 120, 6, C.dim);
  // live
  let l = card(436, 262, 176, 110);
  l +=
    rect(452, 280, 144, 64, 7, { fill: C.card, stroke: C.edge }) +
    bar(462, 292, 64, 7, C.ink, 0.8) +
    bar(462, 306, 90, 5, C.mute) +
    rect(462, 322, 40, 12, 6, { fill: A });
  l +=
    circ(586, 284, 12, { fill: C.green }) +
    pth("M581 284l3.5 3.5l6.5 -7", { stroke: "#080808", sw: 2 });
  l += circ(458, 356, 4, { fill: C.green }) + bar(470, 353, 50, 6, C.mute);
  return svg(
    [glowDef("glow", A, 0.14), clipDef("term", 28, 272, 392, 100, 16)],
    ell(320, 200, 300, 180, { fill: "url(#glow)" }) + e + c + l
  );
})();

/* 8 · VIDEO EDITING ─ challenge: raw footage, attention that drops ───── */
art["video-editing-challenge"] = (() => {
  const A = C.green;
  let b = card(32, 34, 300, 332);
  b +=
    label(50, 52, 60) +
    rect(268, 46, 46, 18, 9, { stroke: C.dim }) +
    bar(278, 52, 26, 6, C.mute);
  const fills = [
    "#2A2A2A",
    "#33382F",
    "#2B2F36",
    "#3A332B",
    "#2A2A2A",
    "#30302A",
    "#2B2F36",
    "#2F2A2A",
    "#33382F",
  ];
  fills.forEach((f, i) => {
    const x = 50 + (i % 3) * 92,
      y = 78 + Math.floor(i / 3) * 82;
    b += thumb(x, y, 82, 50, f, { play: i === 4 });
    b +=
      rect(x + 54, y + 38, 24, 8, 4, { fill: "#080808", op: 0.7 }) +
      bar(x, y + 58, 60, 5, C.dim);
  });
  b +=
    ln(50, 330, 314, 330, { stroke: C.line, sw: 1 }) +
    rect(50, 340, 264, 14, 4, { fill: C.mute, op: 0.7 });
  // retention that falls away
  let r = card(348, 34, 260, 332);
  r += label(366, 52, 72);
  for (let i = 0; i < 4; i++)
    r += ln(366, 96 + i * 50, 590, 96 + i * 50, {
      stroke: "#1A1A1A",
      sw: 1,
      dash: "3 6",
    });
  const pts = [
    [366, 96],
    [384, 150],
    [404, 198],
    [430, 232],
    [470, 252],
    [520, 262],
    [590, 268],
  ];
  r +=
    pth(areaUnder(pts, 296), { fill: "url(#ret)" }) +
    pth(line(pts), { stroke: C.magenta, sw: 3 });
  r +=
    ln(392, 86, 392, 296, { stroke: C.ash, sw: 1.2, dash: "4 4" }) +
    warn(392, 80, 8);
  r += ln(366, 296, 590, 296, { stroke: C.line, sw: 1 });
  r += bar(366, 318, 100, 6, C.mute) + bar(366, 334, 150, 6, C.dim);
  return svg(
    [glowDef("glow", A, 0.12), fade("ret", C.magenta, 0.22)],
    ell(200, 200, 200, 170, { fill: "url(#glow)" }) + b + r
  );
})();

/* 8 · VIDEO EDITING ─ process: graded, then delivered in every format ── */
art["video-editing-process"] = (() => {
  const A = C.green;
  let s = card(28, 28, 380, 344, { rx: 16 });
  // before | after grade
  s += g(
    rect(44, 44, 174, 196, 0, { fill: "url(#raw)" }) +
      rect(218, 44, 174, 196, 0, { fill: "url(#graded)" }) +
      pth("M44 206C100 170 160 192 218 182S320 160 392 194V240H44Z", {
        fill: "#0E0E0E",
      }) +
      pth("M218 182C260 174 320 160 392 194V240H218Z", { fill: "#06140A" }) +
      circ(312, 96, 18, { fill: C.cyan, op: 0.55 }) +
      circ(130, 96, 18, { fill: "#5A5A5A", op: 0.6 }),
    { clip: "frame" }
  );
  s += rect(44, 44, 348, 196, 8, { stroke: C.line });
  s +=
    ln(218, 44, 218, 240, { stroke: C.ink, sw: 2 }) +
    circ(218, 142, 13, { fill: C.ink }) +
    pth("M213 137l-4 5l4 5M223 137l4 5l-4 5", { stroke: "#080808", sw: 1.8 });
  // scopes: vectorscope + curves
  s += rect(44, 256, 112, 100, 8, { fill: C.card, stroke: C.line });
  s +=
    circ(100, 306, 38, { stroke: C.edge }) +
    ln(62, 306, 138, 306, { stroke: C.line, sw: 1 }) +
    ln(100, 268, 100, 344, { stroke: C.line, sw: 1 });
  s += ell(108, 298, 14, 8, { fill: A, op: 0.45, stroke: A, sop: 0.8 });
  s += rect(168, 256, 224, 100, 8, { fill: C.card, stroke: C.line });
  s += ln(180, 344, 380, 268, { stroke: C.line, sw: 1, dash: "3 4" });
  s +=
    pth("M180 344C230 330 250 300 290 300S350 276 380 268", {
      stroke: C.cyan,
      sw: 2,
    }) +
    pth("M180 344C220 336 260 318 300 306S356 280 380 268", {
      stroke: A,
      sw: 2,
    }) +
    pth("M180 344C240 340 270 314 310 310S356 286 380 268", {
      stroke: C.magenta,
      sw: 2,
      sop: 0.8,
    });
  // delivery formats
  let d = card(424, 28, 188, 344, { rx: 16 });
  d += label(440, 46, 60);
  d +=
    thumb(440, 70, 156, 88, "url(#graded)") +
    check(590, 74, 8, "#080808", C.green);
  d +=
    thumb(440, 172, 66, 118, "url(#graded)") +
    check(500, 176, 8, "#080808", C.green);
  d +=
    thumb(520, 172, 76, 76, "url(#graded)") +
    check(590, 176, 8, "#080808", C.green);
  d +=
    bar(520, 262, 76, 6, C.line) +
    bar(520, 262, 60, 6, A) +
    bar(520, 278, 76, 6, C.line) +
    bar(520, 278, 76, 6, A);
  d +=
    bar(440, 312, 156, 6, C.line) +
    bar(440, 312, 156, 6, A, 0.85) +
    bar(440, 330, 110, 6, C.mute) +
    bar(440, 346, 80, 5, C.dim);
  return svg(
    [
      glowDef("glow", A, 0.14),
      clipDef("frame", 44, 44, 348, 196, 8),
      linDef(
        "raw",
        [
          [0, "#3A3A3A"],
          [1, "#1A1A1A"],
        ],
        0,
        1
      ),
      linDef(
        "graded",
        [
          [0, C.green, 0.4],
          [0.6, C.cyan, 0.15],
          [1, "#0B0B0B", 1],
        ],
        0,
        1
      ),
    ],
    ell(240, 200, 240, 180, { fill: "url(#glow)" }) + s + d
  );
})();

/* 9 · YOUTUBE ─ challenge: videos nobody finds ───────────────────────── */
art["youtube-management-challenge"] = (() => {
  const A = C.magenta;
  let u = card(32, 34, 360, 332);
  u += label(50, 52, 84);
  u += thumb(50, 74, 150, 84, "url(#dull)");
  u += warn(196, 78, 9);
  u +=
    bar(216, 82, 60, 6, C.ash, 0.8) +
    rect(216, 96, 158, 26, 6, { fill: C.card, stroke: C.edge }) +
    bar(226, 106, 46, 6, C.ink, 0.7);
  u += bar(216, 132, 72, 6, C.ash, 0.8);
  const field = (y, h, label2) =>
    bar(50, y, label2, 6, C.ash, 0.8) +
    rect(50, y + 14, 324, h, 6, { stroke: C.dim, dash: "4 4" });
  u += field(176, 54, 82) + warn(366, 194, 8);
  u += field(256, 32, 48) + warn(366, 274, 8);
  u +=
    bar(50, 316, 70, 6, C.ash, 0.8) +
    rect(50, 330, 120, 22, 11, { stroke: C.dim }) +
    bar(62, 338, 60, 6, C.mute);
  // flat views
  let v = card(408, 34, 200, 160);
  v += label(424, 52, 60);
  const pts = [
    [424, 150],
    [454, 152],
    [484, 148],
    [514, 151],
    [544, 149],
    [592, 150],
  ];
  v +=
    pth(line(pts), { stroke: C.ash, sw: 2.5 }) +
    ln(424, 168, 592, 168, { stroke: C.line, sw: 1 });
  let o = card(408, 208, 200, 158);
  o += label(424, 226, 74);
  for (let i = 0; i < 3; i++) {
    const y = 248 + i * 36;
    o +=
      thumb(424, y, 52, 29, i === 1 ? "url(#dull)" : `url(#bright${i})`, {
        play: false,
      }) +
      bar(486, y + 5, 90, 6, i === 1 ? C.dim : C.mute) +
      bar(486, y + 17, 60, 5, C.line);
  }
  return svg(
    [
      glowDef("glow", A, 0.12),
      linDef(
        "dull",
        [
          [0, "#3A3A3A"],
          [1, "#222"],
        ],
        0,
        1
      ),
      linDef("bright0", [
        [0, C.blue, 0.6],
        [1, "#121212", 1],
      ]),
      linDef("bright2", [
        [0, C.green, 0.5],
        [1, "#121212", 1],
      ]),
    ],
    ell(210, 200, 200, 170, { fill: "url(#glow)" }) + u + v + o
  );
})();

/* 9 · YOUTUBE ─ process: idea → script → edit → publish, packaged to be clicked ─ */
art["youtube-management-process"] = (() => {
  const A = C.magenta;
  let s = "";
  const heads = [
    (x, y) =>
      circ(x, y - 2, 6, { stroke: A, sw: 1.5 }) +
      ln(x - 3, y + 7, x + 3, y + 7, { stroke: A, sw: 1.5 }),
    (x, y) =>
      rect(x - 6, y - 7, 12, 15, 2, { stroke: A, sw: 1.5 }) +
      ln(x - 3, y - 2, x + 3, y - 2, { stroke: A, sw: 1.2 }) +
      ln(x - 3, y + 2, x + 3, y + 2, { stroke: A, sw: 1.2 }),
    (x, y) =>
      circ(x - 4, y + 4, 3, { stroke: A, sw: 1.4 }) +
      circ(x + 4, y + 4, 3, { stroke: A, sw: 1.4 }) +
      pth(
        `M${x - 2} ${y + 2}L${x + 6} ${y - 7}M${x + 2} ${y + 2}L${x - 6} ${y - 7}`,
        { stroke: A, sw: 1.4 }
      ),
    (x, y) =>
      rect(x - 7, y - 5, 14, 11, 3, { stroke: A, sw: 1.5 }) +
      playTri(x + 0.5, y + 0.5, 6, A),
  ];
  const counts = [3, 2, 2, 1];
  heads.forEach((h, i) => {
    const x = 28 + i * 148;
    s += card(x, 28, 136, 220, { rx: 12 });
    s += h(x + 22, 50) + bar(x + 38, 47, 54, 6, C.ink, 0.8);
    for (let k = 0; k < counts[i]; k++) {
      const y = 74 + k * 56;
      s += rect(x + 10, y, 116, 46, 8, {
        fill: C.card3,
        stroke: i === 2 && k === 0 ? A : C.line,
        sop: i === 2 && k === 0 ? 0.8 : 1,
      });
      s +=
        i >= 2
          ? thumb(x + 18, y + 9, 40, 28, `url(#tb${(i + k) % 3})`, {
              play: false,
            }) +
            bar(x + 66, y + 14, 50, 6, C.mute) +
            bar(x + 66, y + 26, 34, 5, C.dim)
          : bar(x + 20, y + 14, 90 - k * 16, 6, C.mute) +
            bar(x + 20, y + 26, 60, 5, C.dim);
    }
  });
  s += arrow(286, 124, 318, 124, A, 1.8, { dash: "3 3" });
  // packaging: thumbnail A/B + schedule
  let p = card(28, 262, 584, 110, { rx: 12 });
  [0, 1].forEach((k) => {
    const x = 46 + k * 156;
    s += thumb(x, 278, 140, 78, `url(#tb${k ? 1 : 0})`, {
      stroke: k ? A : C.line,
      sw: k ? 2 : 1,
    });
    s +=
      bar(x + 10, 288, 64, 9, C.ink, 0.9) + bar(x + 10, 301, 44, 9, C.ink, 0.9);
    s += txt(x + 132, 292, k ? "B" : "A", {
      size: 10,
      weight: 800,
      fill: C.ash,
      anchor: "end",
    });
  });
  s += check(338, 282, 10, "#080808", C.green);
  s +=
    clock(392, 318, 14, A) +
    bar(416, 306, 90, 8, C.ink, 0.8) +
    bar(416, 322, 130, 6, C.mute) +
    rect(416, 336, 76, 18, 9, { fill: A }) +
    bar(428, 342, 52, 6, "#200828");
  return svg(
    [
      glowDef("glow", A, 0.14),
      ...[C.magenta, C.blue, C.green].map((c, i) =>
        linDef(`tb${i}`, [
          [0, c, 0.55],
          [1, "#121212", 1],
        ])
      ),
    ],
    ell(320, 160, 300, 150, { fill: "url(#glow)" }) + p + s
  );
})();

for (const [slug, data] of Object.entries(art)) {
  fs.writeFileSync(path.join(OUT, `${slug}.svg`), data);
  console.log(`${slug}.svg  ${(Buffer.byteLength(data) / 1024).toFixed(1)} KB`);
}
