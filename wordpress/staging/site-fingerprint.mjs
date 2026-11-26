// Read-only WordPress fingerprint: public REST GETs only, no authentication, no writes.
//
//   node site-fingerprint.mjs snapshot <site-url> <out.json>
//   node site-fingerprint.mjs diff <a.json> <b.json>
//
// Use it to (1) record production before any change, (2) prove a staging copy or a
// restored backup holds the same content, and (3) prove production did NOT change
// while staging was being worked on (diff two production snapshots: expect 0 changes).
// Hostnames are normalised in the diff, so production and staging compare cleanly.
import crypto from "node:crypto";
import fs from "node:fs";

const [mode, a, b] = process.argv.slice(2);
const sha = (s) => crypto.createHash("sha256").update(s ?? "").digest("hex").slice(0, 16);

async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(60000) });
      return res;
    } catch (e) {
      if (i === 2) throw e;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}
async function all(base, route, fields) {
  const out = [];
  const first = await get(`${base}/wp-json/wp/v2/${route}?per_page=100&page=1&_fields=${fields}`);
  if (!first.ok) return { status: first.status, items: [] };
  const pages = Number(first.headers.get("x-wp-totalpages")) || 1;
  out.push(...(await first.json()));
  for (let p = 2; p <= pages; p++) out.push(...(await (await get(`${base}/wp-json/wp/v2/${route}?per_page=100&page=${p}&_fields=${fields}`)).json()));
  return { total: Number(first.headers.get("x-wp-total")), items: out };
}

async function snapshot(site) {
  const base = site.replace(/\/$/, "");
  const host = new URL(base).host;
  // Hostname, plus per-render tokens: Forminator's uniqid() field suffixes and nonce values.
  const norm = (s) =>
    (s ?? "")
      .split(host)
      .join("{HOST}")
      .replace(/(?<![0-9a-f])[0-9a-f]{13}(?![0-9a-f])/g, "{UID}")
      .replace(/(nonce[^"']*["']\s*value=["'])[0-9a-f]{10}/gi, "$1{NONCE}");
  const path = (u) => { try { return new URL(u).pathname; } catch { return u ?? null; } };
  const root = await (await get(`${base}/wp-json/`)).json();
  const home = await get(`${base}/`);
  const homeHtml = await home.text();
  const robots = await get(`${base}/robots.txt`);
  const snap = {
    taken: new Date().toISOString(),
    site: base,
    host,
    root: { name: root.name, description: root.description, home: norm(root.home), url: norm(root.url), namespaces: [...(root.namespaces ?? [])].sort() },
    homepage: {
      status: home.status,
      xRobotsTag: home.headers.get("x-robots-tag"),
      robotsMeta: homeHtml.match(/<meta name=['"]robots['"] content=['"]([^'"]+)/)?.[1] ?? null,
      generator: [...homeHtml.matchAll(/<meta name="generator" content="([^"]+)"/g)].map((m) => m[1].split(";")[0]),
    },
    robotsTxt: robots.ok ? norm(await robots.text()) : robots.status,
    types: Object.keys(await (await get(`${base}/wp-json/wp/v2/types`)).json()).sort(),
  };
  const fields = "id,slug,status,link,modified,title,content,excerpt,featured_media,template,parent,menu_order,categories,tags,yoast_head_json";
  for (const route of ["pages", "posts"]) {
    const { total, items, status } = await all(base, route, fields);
    snap[route] = {
      total: total ?? status,
      items: items.map((x) => {
        const y = x.yoast_head_json ?? {};
        return {
          id: x.id, slug: x.slug, status: x.status, path: path(x.link), modified: x.modified,
          title: x.title?.rendered, content: sha(norm(x.content?.rendered)), contentLength: (x.content?.rendered ?? "").length,
          excerpt: sha(norm(x.excerpt?.rendered)), featured_media: x.featured_media, template: x.template, parent: x.parent,
          categories: x.categories, tags: x.tags,
          seo: { title: y.title, description: y.description, canonical: path(y.canonical), robots: y.robots ? `${y.robots.index},${y.robots.follow}` : null, og_title: y.og_title, og_description: y.og_description, og_image: path(y.og_image?.[0]?.url) },
        };
      }).sort((p, q) => p.id - q.id),
    };
  }
  const media = await all(base, "media", "id,slug,source_url,modified,mime_type,alt_text");
  snap.media = { total: media.total ?? media.status, listed: media.items.length, items: media.items.map((m) => ({ id: m.id, path: path(m.source_url), mime: m.mime_type, alt: m.alt_text })).sort((p, q) => p.id - q.id) };
  for (const t of ["categories", "tags"]) {
    const r = await all(base, t, "id,slug,name,count");
    snap[t] = r.items.map((x) => `${x.id}:${x.slug}:${x.count}`).sort();
  }
  return snap;
}

function diff(A, B) {
  const out = [];
  const cmp = (label, x, y) => { const sx = JSON.stringify(x), sy = JSON.stringify(y); if (sx !== sy) out.push(`${label}\n    A: ${sx?.slice(0, 300)}\n    B: ${sy?.slice(0, 300)}`); };
  cmp("root name/description", [A.root.name, A.root.description], [B.root.name, B.root.description]);
  cmp("plugin REST namespaces", A.root.namespaces, B.root.namespaces);
  cmp("post types", A.types, B.types);
  cmp("generator", A.homepage.generator, B.homepage.generator);
  for (const route of ["pages", "posts"]) {
    cmp(`${route} total`, A[route].total, B[route].total);
    const bi = new Map(B[route].items.map((x) => [x.id, x]));
    for (const x of A[route].items) {
      const y = bi.get(x.id);
      if (!y) { out.push(`${route} #${x.id} ${x.slug}: missing in B`); continue; }
      for (const k of ["slug", "status", "path", "modified", "title", "content", "excerpt", "featured_media", "template", "parent", "categories", "tags", "seo"]) cmp(`${route} #${x.id} ${x.slug} ${k}`, x[k], y[k]);
      bi.delete(x.id);
    }
    for (const y of bi.values()) out.push(`${route} #${y.id} ${y.slug}: only in B`);
  }
  cmp("media total", A.media.total, B.media.total);
  const bm = new Map(B.media.items.map((m) => [m.id, m]));
  let mediaDiff = 0;
  for (const m of A.media.items) { const n = bm.get(m.id); if (!n || n.path !== m.path || n.alt !== m.alt) { mediaDiff++; if (mediaDiff <= 10) out.push(`media #${m.id} ${m.path}: ${n ? "differs" : "missing in B"}`); } }
  if (mediaDiff > 10) out.push(`… ${mediaDiff - 10} more media differences`);
  cmp("categories", A.categories, B.categories);
  cmp("tags", A.tags, B.tags);
  const info = [`indexing A: meta ${A.homepage.robotsMeta} / header ${A.homepage.xRobotsTag}`, `indexing B: meta ${B.homepage.robotsMeta} / header ${B.homepage.xRobotsTag}`];
  return { out, info };
}

if (mode === "snapshot" && a && b) {
  const s = await snapshot(a);
  fs.writeFileSync(b, JSON.stringify(s, null, 2));
  console.log(`snapshot of ${s.site}: ${s.pages.items.length}/${s.pages.total} pages, ${s.posts.items.length}/${s.posts.total} posts, ${s.media.listed} of ${s.media.total} media listed publicly, ${s.root.namespaces.length} REST namespaces -> ${b}`);
} else if (mode === "diff" && a && b) {
  const { out, info } = diff(JSON.parse(fs.readFileSync(a, "utf8")), JSON.parse(fs.readFileSync(b, "utf8")));
  console.log(info.join("\n"));
  console.log(out.length ? `${out.length} difference(s):\n${out.join("\n")}` : "IDENTICAL (content, SEO fields, media, taxonomy, plugins)");
  process.exit(out.length ? 1 : 0);
} else {
  console.log("usage: node site-fingerprint.mjs snapshot <site-url> <out.json> | diff <a.json> <b.json>");
  process.exit(2);
}
