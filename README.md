# Ecosystem site

Live at <https://svelderrainruiz.github.io/ecosystem-site/>. A static stakeholder site: Astro Starlight with
`@astrojs/mdx`. MDX is used only here, never in anything the wiki standard governs. Content comes from public sources
only: the projectbuddy wiki, the public members' wiki Home pages, each public member's `.repo-standards-review.json`,
and `status.json`, generated read-only from the RSR requirement registry. The sync clones anonymously (credential
helpers are disabled), so a repository that is not public fails the sync instead of being read. The revision on a card
is the newest snapshot's, chosen by timestamp; a scope that did not change keeps its earlier snapshot. The export time on
a card is the newest snapshot's acceptance time, shown in UTC to the second.

```bash
npm ci --ignore-scripts          # exact, locked install
npm run status                   # regenerate src/data/status.json (read-only SELECTs; needs the registry settings below)
npm run sync                     # re-copy the public wiki pages into src/content/docs
npm run build                    # build the site, render the briefing PDF, then run scripts/check-site.mjs
npm run preview                  # serve dist/ locally, under the site base
```

The build renders an A4 PDF at `/briefing/briefing.pdf` with Playwright Chromium. On a fresh local install, run
`npx playwright install chromium` once; the Pages workflow installs Chromium itself. `check-site.mjs` extracts and
leak-checks the generated PDF text along with the site pages.

Publishing: a push to `main` runs `.github/workflows/pages.yml`, which builds and checks the site and deploys it only if
the check passes. Pull requests are built and checked but never deployed. Updating the site is therefore: regenerate
the status and pages locally (the registry is not reachable from CI), commit, push.

The home and Ecosystem pages share a member card. For a public VS Code extension with `ext-v` release tags,
set `extensionRelease` in `src/data/members.json` only after the version is verified on both GitHub and the
Marketplace. After deployment, follow the version and Marketplace links on the live card. Do not edit the
generated wiki copy or use a candidate tag as proof of publication.

The site is served under a base path (`site.config.mjs`). Root-absolute links do not get it automatically: `sync` writes
it into the pages it copies, and the few links in the hand-written MDX and frontmatter carry it by hand.

`status` reads the registry connection from the environment, or from an untracked `.env.local`: `REGISTRY_HOST`,
`REGISTRY_PORT`, `REGISTRY_USER`, `REGISTRY_DB` and `REGISTRY_PASSWORD_FILE` (a path to a file holding the password).
Nothing about the registry is stored in this repository.

`scripts/check-site.mjs` fails the build on a broken internal link or anchor, a link that ignores the site base, an
absolute dollar or AI-unit amount, a secret-looking string, a local path or database name, a GitLab URL the Ecosystem
page doesn't state, extra fields on a private member, a member card on the home or Ecosystem page that lacks its own
export time to the second, and a figure that isn't on the North-Star business case page.
`SITE_DIST=<dir>` points the same checks at another copy of the site, for example a mirror of the live one.

Private members (RSR, mprr) appear as counts, export times and rule names only. Figures are relative.

## Direction

The Direction page (`/direction/`), the direction block at the top of the home page and the first briefing slide are written from one file,
`src/data/direction.json`; to update the direction, edit only that file.

- `updated`: Amsterdam local time with its offset (`2026-12-01T17:00+01:00`); it must be a real Amsterdam time.
- `milestone.items[].status`: `done`, `in-progress` or `planned`.
- `next`: items grouped by period (`when`); the home page shows the first item of each group. An item's `provisional`
  flag is for the editors and is never shown.
- `cta`: the primary button and the secondary links.
- `members`: exactly one line per member in `src/data/members.json`.
- `log`: entries dated `YYYY-MM-DD`, shown newest first.
- Text may use `code`, `**bold**` and `[label](url)`; a URL that starts with `/` is a page of this site and gets the base.

The build fails on a malformed file, and `scripts/check-site.mjs` fails if any of them lacks the update time. Readers who
disagree open the `direction-feedback` issue form.

`npm run sync` rewrites the copied wiki pages whole, so it also drops the dated site note at the top of
`src/content/docs/members/ecosystem.md` (#18).

## License

This repository is licensed under the BSD Zero Clause License ([LICENSE](LICENSE), SPDX `0BSD`), the same license as
labview-benchmark-actor, vi-history-suite and lbabus. The pages under `src/content/docs/members/` and
`src/content/docs/results/north-star-business-case.md` are copies of pages from the members' public wikis (`npm run
sync`): they keep the terms of the repositories they come from, and the license above covers everything else.
