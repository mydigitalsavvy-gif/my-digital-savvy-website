# Staging kit (prepared, NOT used yet)

Everything here is for the **staging copy** of the CMS only. Nothing in this folder may be uploaded to, or run against, `https://cms.mydigitalsavvy.com` except `site-fingerprint.mjs`, which only reads public pages.

| File | Purpose |
|---|---|
| `site-fingerprint.mjs` | Read-only snapshot of a WordPress site (pages, posts, media, Yoast fields, plugins), and a diff of two snapshots. Proves a copy or a restored backup is complete, and that production did not change while staging was worked on. |
| `mds-staging-guard.php` | Staging-only mu-plugin: blocks all email and third-party HTTP calls, forces noindex, labels wp-admin "STAGING". Turns itself off on the production host. |

## 1. Staging `wp-config.php` additions

Add above the line `/* That's all, stop editing! */` in the **staging** copy only:

```php
define( 'WP_HOME', 'https://STAGING-HOST' );
define( 'WP_SITEURL', 'https://STAGING-HOST' );
define( 'WP_ENVIRONMENT_TYPE', 'staging' );   // also arms mds-staging-guard.php
define( 'DISABLE_WP_CRON', true );            // no scheduled jobs (scans, syncs, pixel/CAPI, backups)
define( 'WP_DEBUG', true );
define( 'WP_DEBUG_DISPLAY', false );
define( 'WP_DEBUG_LOG', dirname( __DIR__ ) . '/staging-debug.log' ); // outside the web root
```

The staging `DB_NAME`, `DB_USER` and `DB_PASSWORD` must be the **new staging database**. Never define `MDS_FRONTEND_URL`, `MDS_REVALIDATE_SECRET` or `MDS_PREVIEW_SECRET` on staging. If an object cache (Redis/Memcached) is enabled, switch it off on staging (LiteSpeed Cache → Cache → Object), so the two sites can never read each other's cached settings.

## 2. Staging `.htaccess` additions (top of the file)

```apache
# STAGING ONLY - only these IP addresses may open the site (wp-admin, pages and REST API)
<IfModule mod_authz_core.c>
  Require ip YOUR.PUBLIC.IP.ADDRESS
</IfModule>
<IfModule !mod_authz_core.c>
  Order deny,allow
  Deny from all
  Allow from YOUR.PUBLIC.IP.ADDRESS
</IfModule>
<IfModule mod_headers.c>
  Header always set X-Robots-Tag "noindex, nofollow"
</IfModule>
```

Do **not** use HTTP Basic Auth (password-protected directory) on `/wp-json/`: WordPress Application Passwords use the same `Authorization` header, so the importer and the preview would fail. After saving, confirm from a second network (phone on mobile data) that the site is refused. If the staging host sits behind Hostinger's CDN and the rule blocks or allows everyone, switch the CDN off for the staging website first.

## 3. URL rewrite on the staging copy (only if the copy was made by hand)

Hostinger's Copy Website tool rewrites URLs itself. For a manual restore, over SSH, **inside the staging folder**:

```bash
wp db query 'SELECT DATABASE();'          # MUST print the staging database name. If not: STOP.
wp search-replace 'https://cms.mydigitalsavvy.com' 'https://STAGING-HOST' --all-tables-with-prefix --precise --dry-run
wp search-replace 'https://cms.mydigitalsavvy.com' 'https://STAGING-HOST' --all-tables-with-prefix --precise
wp elementor replace-urls https://cms.mydigitalsavvy.com https://STAGING-HOST
wp elementor flush-css
wp option update blog_public 0
wp cache flush
```

## 4. Isolation checks (all must pass before anything is installed)

1. hPanel → Databases: the staging site's `DB_NAME` is a different database from production's.
2. phpMyAdmin (read only, staging database): `siteurl` and `home` in the options table are the staging URL.
3. `node site-fingerprint.mjs snapshot https://STAGING-HOST staging.json` then `diff production.json staging.json`: same pages, posts, media and Yoast fields (host-normalised).
4. Canary user: create an Editor user that exists only on staging. Its Application Password works on staging (`/wp-json/wp/v2/users/me` → 200) and is **rejected by production** (401).
5. A fresh production snapshot diffs IDENTICAL against the one taken before staging work started.

## 5. Staging-only installation order (next phase, after approval)

1. Secure Custom Fields (wordpress.org, by WordPress.org) on staging → check `staging-debug.log`, Elementor editor, Yoast.
2. `../mu-plugins/mds-content-model.php` → `/wp-json/wp/v2/types` lists `service`; `/wp-json/wp/v2/services` returns `[]`; Settings → Permalinks → Save.
3. `../mu-plugins/mds-headless.php` (no `MDS_*` constants) → `/wp-json/mds/v1/paths` lists the same 17 pages and 21 posts.
4. Editor user + Application Password on staging → `pnpm migrate:import` (dry run) → `--apply --expect-site https://STAGING-HOST --only seo-agency-in-nagpur` → review → full run → re-run (0 created).
5. Related services: linked by pass 2 of the full run; check each draft in wp-admin.
6. Local Next.js preview with `WORDPRESS_API_URL=https://STAGING-HOST/wp-json` (local process only, never Vercel), publish on staging only, and compare against production.
