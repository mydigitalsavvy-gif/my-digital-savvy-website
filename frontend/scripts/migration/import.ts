/**
 * Import batch-1 payloads into WordPress as DRAFTS.
 *
 *   pnpm migrate:import                      # dry run (default): validates offline, sends nothing
 *   pnpm migrate:import --apply --expect-site <url> [--allow-production] [--only <slug>] [--log-dir <dir>]
 *
 * Nothing is sent to WordPress without --apply, even when credentials are
 * present. The production CMS additionally needs --allow-production, which
 * is only to be passed with the owner's written approval for that run.
 *
 * Environment (server-side only, never committed, never printed):
 *   WP_IMPORT_API_URL        e.g. https://staging.example.com/wp-json
 *   WP_IMPORT_USER           dedicated Editor-role user
 *   WP_IMPORT_APP_PASSWORD   that user's Application Password
 *
 * Guards (any failure aborts before the first write):
 *   1. The site's own reported URL must equal --expect-site.
 *   2. A production site also needs --allow-production.
 *   3. The user must be an Editor and must NOT be an Administrator.
 *   4. The structured post types (mds-content-model.php) must be registered.
 *
 * Writes:
 *   - Only to the structured post types (service, location_page), only
 *     with status "draft". Nothing is published or deleted; Elementor
 *     pages, their IDs, titles, URLs and Yoast data are never requested
 *     for writing.
 *   - Pass 1 creates or updates one draft per payload. An entry is found
 *     by slug across EVERY status, so a re-run updates the same draft and
 *     never creates a duplicate; a published / scheduled / pending /
 *     private entry with that slug is skipped, never overwritten.
 *   - Pass 2 links related services (catalogue slug → entry ID, looked up
 *     in WordPress after pass 1) on the drafts this run wrote.
 *   - The log is rewritten after every step, so an aborted run still
 *     records which IDs were written. Re-running the same command
 *     completes a partial import (it updates what exists, creates the rest).
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const opt = (name: string) =>
  args.includes(name) ? args[args.indexOf(name) + 1] : undefined;

const APPLY = flag("--apply");
const ALLOW_PRODUCTION = flag("--allow-production");
const EXPECT_SITE = opt("--expect-site")?.replace(/\/$/, "");
const ONLY = opt("--only");
const API = process.env.WP_IMPORT_API_URL?.replace(/\/$/, "");
const USER = process.env.WP_IMPORT_USER;
const PASS = process.env.WP_IMPORT_APP_PASSWORD;
const DIR = path.resolve(__dirname, "../../../wordpress/migration/batch-1");
const LOG_DIR = path.resolve(opt("--log-dir") ?? DIR);

/** Sites that are live. Importing into one needs --allow-production. */
const PRODUCTION_SITES = [
  "https://cms.mydigitalsavvy.com",
  "https://mydigitalsavvy.com",
  "https://www.mydigitalsavvy.com",
];

const SERVICE_SLUGS = [
  "local-seo-gmb-optimization",
  "social-media-management",
  "social-media-marketing",
  "search-engine-optimization",
  "search-engine-marketing",
  "graphic-designing",
  "website-development",
  "video-editing",
  "youtube-management",
];

/** Statuses an entry can have; all are checked so nothing is duplicated. */
const ALL_STATUSES = "publish,future,draft,pending,private";

interface ToolRow {
  name: string;
  logo_url?: string | null;
}
interface Payload {
  source: { page_id: number; url: string; kind: string };
  target: { post_type: string; rest_base: string };
  body: {
    title: string;
    slug: string;
    status: string;
    content?: string;
    featured_media?: number;
    acf: Record<string, unknown> & {
      public_path?: string;
      catalogue_slug?: string;
      hero?: { headline?: string };
      benefits?: { title: string; body: string; image_url?: string | null }[];
      tools?: ToolRow[];
    };
    meta: Record<string, string>;
  };
  relations?: {
    related_services?: { catalogue_slug: string; reason: string }[];
  };
}

class Refusal extends Error {}

const auth = () => "Basic " + Buffer.from(`${USER}:${PASS}`).toString("base64");

/** Never let a credential reach the console or the log. */
function redact(text: string): string {
  let out = text;
  for (const secret of [PASS, PASS && auth()].filter(Boolean) as string[])
    out = out.split(secret).join("[redacted]");
  return out;
}

async function wp<T>(p: string, init: RequestInit = {}): Promise<T> {
  return (await request<T>(p, init)).data;
}

async function request<T>(
  p: string,
  init: RequestInit = {}
): Promise<{ data: T; totalPages: number }> {
  const method = init.method ?? "GET";
  let res: Response;
  try {
    res = await fetch(`${API}/${p.replace(/^\//, "")}`, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: auth(),
        ...(init.headers ?? {}),
      },
    });
  } catch (e) {
    throw new Error(`${method} ${p}: network error (${(e as Error).message})`);
  }
  const text = await res.text();
  if (!res.ok) {
    let detail = text.slice(0, 300);
    try {
      const j = JSON.parse(text) as { code?: string; message?: string };
      if (j.code || j.message) detail = `${j.code ?? ""} ${j.message ?? ""}`;
    } catch {}
    throw new Error(`${method} ${p} → HTTP ${res.status}: ${detail.trim()}`);
  }
  return {
    data: JSON.parse(text) as T,
    totalPages: Number(res.headers.get("x-wp-totalpages")) || 1,
  };
}

function loadPayloads(): Payload[] {
  return fs
    .readdirSync(DIR)
    .filter(
      (f) =>
        f.endsWith(".json") &&
        f !== "manifest.json" &&
        !f.startsWith("import-log")
    )
    .map(
      (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")) as Payload
    )
    .filter((p) => !ONLY || p.body.slug === ONLY);
}

/** Offline checks that need no WordPress access. */
function validate(p: Payload, all: Payload[]): string[] {
  const problems: string[] = [];
  const a = p.body.acf;
  if (p.body.status !== "draft") problems.push("status is not draft");
  if (
    /data-widget_type|elementor-[a-z]|<script|<style|\sclass=|\sstyle=/i.test(
      JSON.stringify(p.body)
    )
  )
    problems.push("contains Elementor/unsafe markup");
  if (!a.public_path || !String(a.public_path).startsWith("/"))
    problems.push("missing public_path");
  if (!p.body.meta._yoast_wpseo_title) problems.push("missing Yoast title");
  if (!p.body.title) problems.push("missing title");
  if (!p.body.slug) problems.push("missing slug");
  for (const other of all) {
    if (other === p || other.target.post_type !== p.target.post_type) continue;
    if (other.body.slug === p.body.slug)
      problems.push(`duplicate slug with ${other.source.url}`);
    if (other.body.acf.public_path === a.public_path)
      problems.push(`duplicate public_path with ${other.body.slug}`);
  }
  if (p.target.post_type === "service") {
    if (!SERVICE_SLUGS.includes(a.catalogue_slug ?? ""))
      problems.push(`unknown catalogue_slug "${a.catalogue_slug ?? ""}"`);
    if (
      all.some(
        (o) =>
          o !== p &&
          o.target.post_type === "service" &&
          o.body.acf.catalogue_slug === a.catalogue_slug
      )
    )
      problems.push(`catalogue_slug "${a.catalogue_slug}" used twice`);
    if (!a.hero?.headline) problems.push("missing hero headline");
    for (const r of p.relations?.related_services ?? []) {
      if (!SERVICE_SLUGS.includes(r.catalogue_slug))
        problems.push(`related service "${r.catalogue_slug}" is unknown`);
      if (r.catalogue_slug === a.catalogue_slug)
        problems.push("related to itself");
    }
  }
  return problems;
}

/*
 * Existing media-library ID for an image URL. Never uploads. The whole
 * library is indexed once (every page, by X-WP-TotalPages, including each
 * attachment's resized copies): a filename search misses short names such
 * as "1.png" among dozens of hits.
 */
/** The same file under the public or the CMS host is the same attachment. */
const mediaKey = (u: string) => u.replace(/^https?:\/\/[^/]+/, "");
// One shared promise: logos are resolved in parallel, and every caller
// must wait for the complete index, not read a half-built one.
let mediaIndex: Promise<Map<string, number>> | null = null;
async function resolveMedia(url: string | null | undefined) {
  if (!url) return null;
  mediaIndex ??= loadMediaIndex();
  return (await mediaIndex).get(mediaKey(url)) ?? null;
}
async function loadMediaIndex() {
  const index = new Map<string, number>();
  for (let page = 1, total = 1; page <= total; page++) {
    const { data, totalPages } = await request<
      {
        id: number;
        source_url: string;
        media_details?: { sizes?: Record<string, { source_url?: string }> };
      }[]
    >(
      `wp/v2/media?per_page=100&page=${page}&_fields=id,source_url,media_details`
    );
    total = totalPages;
    for (const m of data) {
      index.set(mediaKey(m.source_url), m.id);
      for (const s of Object.values(m.media_details?.sizes ?? {}))
        if (s.source_url && !index.has(mediaKey(s.source_url)))
          index.set(mediaKey(s.source_url), m.id);
    }
  }
  return index;
}

interface LogItem {
  pass: 1 | 2;
  slug: string;
  action:
    | "created draft"
    | "updated draft"
    | "skipped"
    | "linked related services"
    | "failed";
  id?: number;
  source_page_id?: number;
  detail?: string;
}
const log: {
  status: "running" | "completed" | "refused" | "aborted";
  started: string;
  finished?: string;
  site?: string;
  args: string[];
  error?: string;
  warnings: string[];
  items: LogItem[];
} = {
  status: "running",
  started: new Date().toISOString(),
  args,
  warnings: [],
  items: [],
};
let logFile: string | null = null;
function writeLog() {
  if (!logFile) return;
  const tmp = `${logFile}.tmp`;
  fs.writeFileSync(tmp, redact(JSON.stringify(log, null, 2)) + "\n");
  fs.renameSync(tmp, logFile);
}
function record(item: LogItem) {
  log.items.push(item);
  writeLog();
}
function warn(message: string) {
  log.warnings.push(message);
  console.log(`  ! ${message}`);
  writeLog();
}

async function findExisting(p: Payload) {
  return wp<{ id: number; status: string; meta?: Record<string, unknown> }[]>(
    `wp/v2/${p.target.rest_base}?slug=${encodeURIComponent(p.body.slug)}&status=${ALL_STATUSES}&context=edit&per_page=10&_fields=id,status,meta`
  );
}

async function main() {
  const payloads = loadPayloads();
  if (!payloads.length)
    throw new Refusal(`No payloads found${ONLY ? ` for --only ${ONLY}` : ""}`);
  console.log(
    `${payloads.length} payload(s) in ${DIR}\nMode: ${APPLY ? "APPLY (drafts only)" : "DRY RUN (nothing is sent to WordPress)"}\n`
  );

  let invalid = 0;
  for (const p of payloads) {
    const problems = validate(p, payloads);
    if (problems.length) invalid++;
    const rel = (p.relations?.related_services ?? [])
      .map((r) => r.catalogue_slug)
      .join(", ");
    console.log(
      `${problems.length ? "✗" : "✓"} ${p.target.post_type.padEnd(14)} ${String(p.body.acf.public_path).padEnd(48)} "${p.body.title}"${rel ? `  → related: ${rel}` : ""}${problems.length ? `\n    ${problems.join("; ")}` : ""}`
    );
  }
  if (invalid) throw new Refusal(`${invalid} payload(s) failed validation`);
  if (!APPLY) {
    console.log(
      "\nDry run complete. Nothing was sent to WordPress.\n" +
        "Pass 1 would create or update one draft per payload; pass 2 would link the related services listed above."
    );
    return;
  }

  // ── guards (no writes before all pass) ───────────────────────────
  if (!API || !USER || !PASS)
    throw new Refusal(
      "WP_IMPORT_API_URL, WP_IMPORT_USER and WP_IMPORT_APP_PASSWORD are required with --apply"
    );
  if (!EXPECT_SITE)
    throw new Refusal("--expect-site <url> is required with --apply");
  fs.mkdirSync(LOG_DIR, { recursive: true });
  logFile = path.join(LOG_DIR, `import-log-${Date.now()}.json`);
  writeLog();

  const root = await wp<{ url?: string; home?: string }>("");
  const site = (root.home ?? root.url ?? "").replace(/\/$/, "");
  log.site = site;
  writeLog();
  if (site !== EXPECT_SITE)
    throw new Refusal(`API reports site "${site}", expected "${EXPECT_SITE}"`);
  if (PRODUCTION_SITES.includes(site) && !ALLOW_PRODUCTION)
    throw new Refusal(
      `"${site}" is the production CMS. Re-run with --allow-production only with the owner's written approval for this import.`
    );
  const me = await wp<{ roles?: string[] }>(
    "wp/v2/users/me?context=edit&_fields=roles"
  );
  const roles = me.roles ?? [];
  if (roles.includes("administrator"))
    throw new Refusal("the importer must not be an Administrator");
  if (!roles.includes("editor"))
    throw new Refusal(
      `the importer needs the Editor role (has: ${roles.join(", ") || "none"})`
    );
  const types = await wp<Record<string, unknown>>("wp/v2/types");
  for (const t of new Set(payloads.map((p) => p.target.post_type))) {
    if (!types[t])
      throw new Refusal(
        `post type "${t}" is not registered (install mds-content-model.php first)`
      );
  }
  console.log(`\nSite ${site} · role ${roles.join(", ")} · guards passed`);
  console.log(`Log: ${logFile}\n`);

  // ── pass 1: one draft per payload ────────────────────────────────
  const written = new Map<string, { id: number; payload: Payload }>();
  for (const p of payloads) {
    const existing = await findExisting(p);
    if (existing.length > 1) {
      record({
        pass: 1,
        slug: p.body.slug,
        action: "skipped",
        detail: `${existing.length} entries share this slug (${existing.map((e) => `#${e.id} ${e.status}`).join(", ")}); resolve by hand`,
      });
      console.log(`- ${p.body.slug}: skipped (several entries share the slug)`);
      continue;
    }
    const target = existing[0];
    if (target && target.status !== "draft") {
      record({
        pass: 1,
        slug: p.body.slug,
        action: "skipped",
        id: target.id,
        detail: `existing entry is "${target.status}"; only drafts are updated`,
      });
      console.log(
        `- ${p.body.slug}: skipped (#${target.id} is ${target.status})`
      );
      continue;
    }
    const sourceId = target?.meta?.mds_source_page_id;
    if (target && sourceId && String(sourceId) !== String(p.source.page_id)) {
      record({
        pass: 1,
        slug: p.body.slug,
        action: "skipped",
        id: target.id,
        detail: `draft #${target.id} came from page ${String(sourceId)}, not ${p.source.page_id}`,
      });
      console.log(
        `- ${p.body.slug}: skipped (draft #${target.id} has another source)`
      );
      continue;
    }

    const acf = { ...p.body.acf } as Record<string, unknown>;
    if (p.body.acf.benefits) {
      acf.benefits = await Promise.all(
        p.body.acf.benefits.map(async (b) => {
          const row: Record<string, unknown> = { title: b.title, body: b.body };
          if (b.image_url) {
            row.image = await resolveMedia(b.image_url);
            if (!row.image)
              warn(
                `${p.body.slug}: image not in the media library, left empty: ${b.image_url}`
              );
          }
          return row;
        })
      );
    }
    if (p.body.acf.tools) {
      acf.tools = await Promise.all(
        p.body.acf.tools.map(async (t) => {
          const logo = await resolveMedia(t.logo_url);
          if (t.logo_url && !logo)
            warn(
              `${p.body.slug}: "${t.name}" logo not in the media library, left empty: ${t.logo_url}`
            );
          return { name: t.name, logo };
        })
      );
    }
    const body = {
      ...p.body,
      status: "draft",
      acf,
      meta: { ...p.body.meta, mds_source_page_id: String(p.source.page_id) },
    };
    try {
      const saved = await wp<{ id: number; status: string }>(
        target
          ? `wp/v2/${p.target.rest_base}/${target.id}`
          : `wp/v2/${p.target.rest_base}`,
        { method: "POST", body: JSON.stringify(body) }
      );
      if (saved.status !== "draft")
        throw new Error(
          `WordPress saved #${saved.id} as "${saved.status}", expected draft`
        );
      written.set(p.body.slug, { id: saved.id, payload: p });
      record({
        pass: 1,
        slug: p.body.slug,
        action: target ? "updated draft" : "created draft",
        id: saved.id,
        source_page_id: p.source.page_id,
      });
      console.log(
        `✓ ${p.body.slug}: ${target ? "updated" : "created"} draft #${saved.id}`
      );
    } catch (e) {
      record({
        pass: 1,
        slug: p.body.slug,
        action: "failed",
        id: target?.id,
        detail: redact((e as Error).message),
      });
      throw e;
    }
  }

  // ── pass 2: related services, by catalogue slug ──────────────────
  const withRelations = [...written.values()].filter(
    (w) => w.payload.relations?.related_services?.length
  );
  if (withRelations.length) {
    const services = await wp<
      { id: number; status: string; acf?: { catalogue_slug?: string } }[]
    >(
      `wp/v2/services?status=${ALL_STATUSES}&context=edit&per_page=100&_fields=id,status,acf`
    );
    const bySlug = new Map<string, number[]>();
    for (const s of services) {
      const c = s.acf?.catalogue_slug;
      if (c) bySlug.set(c, [...(bySlug.get(c) ?? []), s.id]);
    }
    console.log("\nPass 2: related services");
    for (const { id, payload } of withRelations) {
      const rows: { service: number; reason: string }[] = [];
      for (const r of payload.relations!.related_services!) {
        const ids = bySlug.get(r.catalogue_slug) ?? [];
        if (ids.length !== 1) {
          warn(
            `${payload.body.slug}: related "${r.catalogue_slug}" ${ids.length ? `matches ${ids.length} entries` : "has no entry yet"}; left out (re-run to link it)`
          );
          continue;
        }
        rows.push({ service: ids[0], reason: r.reason });
      }
      try {
        await wp(`wp/v2/${payload.target.rest_base}/${id}`, {
          method: "POST",
          body: JSON.stringify({ acf: { related_services: rows } }),
        });
        record({
          pass: 2,
          slug: payload.body.slug,
          action: "linked related services",
          id,
          detail: rows.map((r) => `#${r.service}`).join(", "),
        });
        console.log(
          `✓ ${payload.body.slug}: #${id} → ${rows.map((r) => `#${r.service}`).join(", ") || "(none)"}`
        );
      } catch (e) {
        record({
          pass: 2,
          slug: payload.body.slug,
          action: "failed",
          id,
          detail: redact((e as Error).message),
        });
        throw e;
      }
    }
  }
  log.status = "completed";
}

main()
  .catch((e) => {
    log.status = e instanceof Refusal ? "refused" : "aborted";
    log.error = redact((e as Error).message);
    console.error(
      `\n${e instanceof Refusal ? "REFUSED" : "ABORTED"}: ${log.error}`
    );
    const done = log.items.filter((i) => i.id && i.action !== "skipped");
    if (done.length)
      console.error(
        `Written before stopping: ${done.map((i) => `${i.slug} #${i.id}`).join(", ")}. Re-run the same command to finish; existing drafts are updated, not duplicated.`
      );
    process.exitCode = 1;
  })
  .finally(() => {
    log.finished = new Date().toISOString();
    writeLog();
    if (logFile) console.log(`\nLog: ${logFile} (${log.status})`);
  });
