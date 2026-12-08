# Software Factory website

Static marketing site for the Software Factory Windows desktop app (a tool for managing a team of AI agents that completes a whole project). Built with Astro (static output), TypeScript and plain CSS; no client framework. Served by nginx in Docker.

## Requirements

Node.js 20+ and npm. Playwright's Chromium and WebKit for the browser tests (`npm run test:setup`).

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at http://localhost:4321 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve `dist/` locally (used by the browser tests) |
| `npm test` | `build`, then `node --test tests/` (unit/static checks), then `playwright test` (browser, axe, CSP) |
| `npm run test:e2e` | Browser tests only (needs a built `dist/`) |
| `npm run render:sizzler` | Re-render the sizzler video into `public/video/` (see below) |

## Editing content

All copy, links and the mock-app data live in `src/data/site.ts`. Components only format that data. Change text there and rebuild; no component edits are needed.

- The `PLACEHOLDERS` list at the top of the file names every value the owner still has to confirm; each is also marked `TODO(PO)` next to its value.
- The animated hero app mock reads `mock.*` in the same file. Progress values must be multiples of 10 (a test checks this, because bar widths are CSS classes, not inline styles).
- Design tokens are in `src/styles/tokens.css`; the design spec is `docs/design.md`.

## Sizzler video

`public/video/sizzler.mp4` (H.264), `sizzler.webm` (VP9), `sizzler-poster.webp` and `sizzler.vtt` are generated from `tools/sizzler/` (render-only, not part of the site build), which implements `docs/sizzler-storyboard.md`.

- `tools/sizzler/scene.html` + `scene.js` is a deterministic scene: every frame is a pure function of the frame number (`window.SIZZLER.seek(f)`). Open it in a browser with `?f=<frame>` to inspect a frame, or `?play` to preview.
- `npm run render:sizzler` steps all 1200 frames (40 s at 30 fps) in Playwright Chromium, then encodes with ffmpeg. ffmpeg/ffprobe come from `$FFMPEG_PATH`/`$FFPROBE_PATH`, `tools/sizzler/.bin/` or `PATH`; on Linux x64 a static build is downloaded into `.bin/` if none is found. A full render takes several minutes.
- Stills only: `node tools/sizzler/render.mjs --frames 0,450,1140 --out /tmp/stills`.
- Copy, timings and screenshots are in `scene.js`; the screenshots come from `public/images/screenshots/`. Re-render after changing any of them, then run `node --test tests/sizzler.test.mjs` (checks size, codec, resolution, fps and duration).

## Docker

```sh
docker build -t software-factory-website .
docker run --rm -p 8080:80 software-factory-website   # http://localhost:8080
# or
docker compose up --build
```

The image builds the site with Node and serves `dist/` with `nginx.conf`, which sets the security headers, including a strict CSP (`style-src 'self'`, no inline styles). The only executable inline script is the tiny `html.js` marker in `src/layouts/Base.astro`, allowed by hash. If you edit it, regenerate its `sha256` in `nginx.conf`; `tests/security-headers.test.mjs` fails when the hash drifts. The page also contains two inline `application/ld+json` blocks (SEO structured data); these are data, not executed, so CSP `script-src` does not apply to them. All other scripts are bundled as external files.

## IIS hosting

The live site (https://softwarefactory.yeahlolnice.com) runs on IIS. `public/web.config` is copied into `dist/` by the build and sets the same security headers as `nginx.conf`, plus MIME types, cache headers and the 404 page. `tests/security-headers.test.mjs` fails if the two drift. Deploy by copying the contents of `dist/` to the IIS site folder.

The installer is served from `/downloads/` on the same site and is not in this repo. For each release:

1. In the app repo, set the version in `src-tauri/tauri.conf.json`, `package.json` and the root `Cargo.toml`, then run `npm run app:build`.
2. Copy `target\release\bundle\nsis\AI Software Factory_<version>_x64-setup.exe` to `downloads\software-factory-<version>-setup.exe` in the IIS site folder.
3. Set `version` in `src/data/site.ts` (the download URL is built from it), rebuild and redeploy `dist/`. Keep the `downloads` folder when replacing the site files.

## Analytics (Google Tag Manager)

The container IDs are `analytics.gtmIds` in `src/data/site.ts`: this site's own container (`GTM-P8QGT724`), then the shared yeahlolnice.com container (`GTM-W5SZSFFV`), so one GA4 property covers every yeahlolnice.com site. An empty list turns tracking off. `src/scripts/analytics.js` loads GTM from an external bundle, so the CSP needs no inline script, and pushes a `download_click` event to the `dataLayer` whenever an installer link (`data-cta="download"`) is clicked, with `file_name`, `link_url`, `link_text` and `cta_location`.

- In GTM, track downloads with a **Custom Event** trigger named `download_click` feeding a GA4 Event tag; add Data Layer Variables for the fields above.
- The CSP in `nginx.conf` and `public/web.config` allows Google Tag Manager and GA4 only. GTM **Custom HTML** tags and tags that load other domains (ads pixels and so on) are blocked until both CSPs allow them.
- The footer's `footer.privacyNote` says the site uses GTM/GA; update it if you add other tags.

## Owner-supplied items (not yet provided)

1. Screenshots: none supplied. The hero uses a CSS-only app mock. Real screenshots can be added under `public/` and wired in via `src/data/site.ts` and the components. A product-specific `public/og.png` (social preview) is also worth replacing.
2. Product name, company name, tagline: `productName`, `companyName`, `tagline` are placeholders.
3. Copy to confirm: How it works steps, feature claims, FAQ answers (platforms, code safety, pricing, support), system requirements (RAM/storage), support/contact text.

## QA

`qa/report.md` holds the latest QA report, including the status of every bug. Full-page screenshots are written to `qa/screenshots/` by the browser tests.
