# flexaccess.dev

The home page for [flexaccess.dev](https://flexaccess.dev) — open-source tunneling and VPN utilities from the [flexaccessdev](https://github.com/flexaccessdev) organization.

A fully prerendered static site: React 19 + React Router v7 (framework mode, `ssr: false` with an explicit `prerender` route list), Vite, TypeScript, and vanilla CSS. No server runtime.

## Development

```sh
npm install
npm run dev        # http://localhost:5173
```

## Build

```sh
npm run build      # output in build/client
npm run preview    # serve the built site locally
```

## Formatting

```sh
npm run format        # rewrite files with Prettier
npm run format:check  # report unformatted files without changing them
```

The build runs `react-router build`, then three post-build steps:

- `scripts/flatten-html.mjs` — renames prerendered `route/index.html` files to `route.html` so GitHub Pages serves clean URLs without trailing slashes, and deletes React Router's unused `__spa-fallback.html`
- `scripts/generate-sitemap.mjs` — writes `sitemap.xml` from the route list in `site.config.mjs`
- `scripts/generate-llms.mjs` — writes `llms.txt`, the site summarized for language models, from each prerendered page's title and description

## Editing content

- `public/robots.txt` — lets every crawler, search engines and named AI crawlers alike, index the whole site, and declares Content Signals allowing search, AI input and AI training; `src/seo.ts` gives every page its OpenGraph tags, canonical URL and schema.org JSON-LD
- `site.config.mjs` — site URL and the list of prerendered routes (drives prerendering, the sitemap, and canonical URLs). Any new route must be added here or it won't be emitted as static HTML.
- `src/data.ts` — all product content (taglines, features, install commands and app downloads, client apps, shared repos, comparison table)
- `src/routes/` — page components. `ezvpn.tsx` and `flextunnel.tsx` are the product landing pages, each composing its own order from `src/components/product-sections.tsx`; every other route module is one guide
- `src/guides/` — the user guides (see below)
- `src/components/` — `code-block.tsx` / `copy-button.tsx` (code with copy-to-clipboard), `install-block.tsx` (install commands and app downloads), `quick-start.tsx` (numbered walkthrough), `diagrams.tsx` + `flows.ts` (the hero SVG and the per-product flow diagrams), `terminal-demo.tsx` (the terminal recording player), `section-heading.tsx`
- `src/index.css` — design tokens (light and dark, via `prefers-color-scheme`); `src/app.css` — component styles
- `public/og.png` — social-preview image, rendered from `scripts/og/og.html` with `scripts/render-og.sh` (needs a local Chrome; not part of the build)
- `public/demos/` — the terminal recordings on the product pages; see below

## The guides

The user guides for both tools and their apps live here, not in the product repos, which keep only their development docs. A product's landing page ends in a slash (`/ezvpn/`, `/flextunnel/`) and its guides sit under it (`/ezvpn/server`, `/flextunnel/ios`, …): `ezvpn/index.html` shares its folder with the guides, so GitHub Pages serves it from the directory and redirects `/ezvpn` there.

- `src/guides/catalog.ts` — every guide's slug, title, one-line description and group; the landing pages, the guide footers and the page titles read it
- `src/guides/<product>/<slug>.tsx` — one guide each, a `GuideText`: an intro and sections with stable `id`s (the product repos link to them)
- `src/guides/visuals.tsx` — `Steps`, `Ui`, `UiPath`, `Callout`, `Table`, and `Still` / `StillRow` for screenshots
- `src/components/guide.tsx` — the guide layout: title, the sticky "On this page" contents, the sections, and the product's other guides

A new guide needs its catalog entry, its content file, a route module in `src/routes/` (copy an existing one), and its path in `src/routes.ts` and `site.config.mjs`.

### Guide screenshots

Screenshots are real captures of the apps, stored as WebP in `public/images/` (never in a folder named like a route, which would stop the flattening above). Each is listed in the `STILLS` registry in `src/guides/visuals.tsx` with its pixel size and the capture's scale, so the page reserves its space and shows it at its natural size. A screenshot may show the app's version; its caption then says which version it was taken with.

| Source                                                             | How they were taken                                                                                                                                                       |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| flextunnel iOS (`ios-*`)                                           | The app's XCUITest run (`ci/e2e.sh` in flextunnel-ios, through `scripts/mac-ci.sh` on the Mac host), then `xcrun xcresulttool export attachments`; resized to 804 px wide |
| ezvpn and flextunnel Android (`*-android-*`)                       | The emulator, with `adb exec-out screencap -p`; ezvpn's profiles come from `scripts/e2e.sh --serve`; resized to 720 px wide                                               |
| ezvpn Mac app, flextunnel desktop app (`ezvpn-mac-*`, `desktop-*`) | The release DMGs on the macOS VM, `screencapture -o -l <window id>`, at 1x                                                                                                |
| ezvpn Windows app (`ezvpn-win-*`)                                  | The release MSI on a Windows desktop session, window captures at 100% scale                                                                                               |

Use throwaway keys, endpoint IDs and private addresses only, and check every capture for usernames, hostnames and public IPs before committing it. Convert with `magick shot.png -quality 85 -define webp:method=6 name.webp`.

## The demo recordings

The product pages play [asciicast recordings](https://docs.asciinema.org/manual/asciicast/v2/) from `public/demos/`. Each shows a real session on two Linux hosts in a tmux window with the server on the left and the client on the right.

- `ezvpn.cast` — key generation (the server's identity and authentication keys, the client's key), a five-setting server config, a client connecting by endpoint ID and key fingerprint, a ping through the tunnel, and a disconnect
- `flextunnel.cast` — the same keyed setup as ezvpn's: a flexaccess-keys key pair on the client, an authentication key and a three-line config on the server, the server as a destination in the client's config by endpoint ID and key fingerprint, and a second shell on the client fetching a page served only on the server's loopback through the SOCKS5 port
- `flextunnel-quick.cast` — a `--quick` session, the second demo on the flextunnel page: the client prints its session key's fingerprint, the server admits it and prints its endpoint ID and key fingerprint for the client's prompts, and the second shell fetches the same page while the client's live panel runs above it

They are played by a self-hosted [asciinema-player](https://docs.asciinema.org/manual/player/), loaded only when the demo scrolls into view (`src/components/terminal-demo.tsx`); its colours are the `flexaccess` theme in `src/app.css`.

`scripts/demo/record-ezvpn.sh` and `scripts/demo/record-flextunnel.sh` re-record the demos. Use dedicated SSH accounts. The flextunnel recorder stops existing flextunnel processes and clears `~/demo` on both hosts. With `--install`, it also removes existing copies of the demo binaries from `~/.local/bin` before recording and removes the newly installed copies afterward.

Run the relevant command after a release changes what a demo shows, then commit the `.cast`:

```sh
DEMO_SERVER=debian@server-host DEMO_CLIENT=debian@client-host \
  scripts/demo/record-ezvpn.sh --install
DEMO_SERVER=debian@server-host DEMO_CLIENT=debian@client-host \
  scripts/demo/record-flextunnel.sh --install          # flextunnel.cast
DEMO_SERVER=debian@server-host DEMO_CLIENT=debian@client-host \
  scripts/demo/record-flextunnel.sh --quick --install  # flextunnel-quick.cast
```

They need `tmux`, `node` and `asciinema` 3.x locally, and two Linux hosts that this machine can ssh into (with passwordless sudo for ezvpn, which runs as root; flextunnel needs it only for `DEMO_DISABLE_IPV6_IFACE`). The scripts type the commands, wait for the real output, and never edit what was on screen; their keystroke helpers are in `scripts/demo/lib.sh`, and `scripts/demo/finish-cast.mjs` only cuts tmux's teardown off the end and rejects a recording that shows a non-private IP address. `--install` starts the recording with the install one-liners (so it shows the latest release); without it the hosts' already-installed binaries are used, which is how to record an unreleased build. Each script's header lists its environment variables.

If a recording's terminal size or length changes, update `cols`, `rows` and `poster` in its entry in the product's `demos` list in `src/data.ts`; `poster` is a playback time, after pauses are shortened to two seconds.

## Deployment

`.github/workflows/pages.yml` builds the site on every push to `main` and publishes
`build/client` to GitHub Pages. GitHub Pages serves `public/404.html` for unknown paths.
`.github/workflows/format.yml` runs `npm run format:check` on every push to `main` and on pull requests.
