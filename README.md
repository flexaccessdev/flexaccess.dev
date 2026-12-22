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

The build runs `react-router build`, then four post-build steps:

- `scripts/flatten-html.mjs` — renames prerendered `route/index.html` files to `route.html` so pages are served at clean URLs without trailing slashes, and deletes React Router's unused `__spa-fallback.html`
- `scripts/generate-sitemap.mjs` — writes `sitemap.xml` from the route list in `site.config.mjs`
- `scripts/generate-llms.mjs` — writes `llms.txt`, the site summarized for language models, from each prerendered page's title and description
- `scripts/generate-llms-full.mjs` — writes `llms-full.txt`, the text of every prerendered page as Markdown in one file

## Editing content

- `public/robots.txt` — lets every crawler, search engines and named AI crawlers alike, index the whole site, and declares Content Signals allowing search, AI input and AI training; `src/seo.ts` gives every page its OpenGraph tags, canonical URL and schema.org JSON-LD
- `public/_headers` — tells Cloudflare to send `llms.txt` and `llms-full.txt` as UTF-8; without it browsers garble the dashes
- `site.config.mjs` — site URL and the list of prerendered routes (drives prerendering, the sitemap, and canonical URLs). Any new route must be added here or it won't be emitted as static HTML.
- `src/data.ts` — all product content (taglines, each product's layer, features, install commands and app downloads, client apps, `withOther`: what the other tool adds, written per product; `together`: how the two combine, on the home page; shared repos; the "What each layer covers" table)
- `src/routes/` — page components. `home.tsx` presents the platform: the two layers, how they combine, the guide finder and the shared foundation. `connection.tsx` (`/connection`: the one connection both tools make, step by step, then what each tool carries over it, the relays and the shared repos) and `keys.tsx` (flexaccess-keys) are the platform pages. The connection page covers only what the two tools share; how each tool carries traffic stays in the "How it works" section of its own page, which the connection page hands off to and which links back. Its steps are sourced from flexaccess-iroh's `docs/`, so update them together. `ezvpn.tsx` and `flextunnel.tsx` are the product landing pages, each composing its own order from `src/components/product-sections.tsx` (`GetIt` holds a product's apps, CLI and install commands; `WithOther` ends the page with what the other tool adds); the two are not built alike, so neither are their pages. Every other route module is one guide
- `src/guides/` — the user guides (see below)
- `src/guides/features.tsx` — the `/features` page: what both tools share from flexaccess-iroh and the flexaccessdev forks of iroh and noq, one section per feature, with what each layer adds and where it is set. The home page's "Common features" cards link to its section ids
- `src/guides/relays.tsx` and `src/guides/self-hosting.tsx` — `/relays` (the public relays or your own, the relay token, a relay on the server's machine, QUIC address discovery, relay health, the settings in each tool) and `/relays/self-hosting` (running `iroh-relay`). Sourced from flexaccess-iroh's `docs/relays-and-address-lookup.md` and `docs/self-hosting.md`, which keep the design and the checks that need a checkout; update them together. Relay-only mode and tunnel-rs-based checks stay off these pages
- `src/guides/key-scripts.tsx` — `/keys/scripts`: flexaccess-keys' standalone scripts and the OpenSSL, Node.js and Python recipes, copied from its `docs/scripts.md`
- `src/components/shared-page.tsx` — the layout of the pages that are not one product's guide (features, relays, self-hosting, key scripts, post-quantum): the guide layout with the contents only
- `src/guides/post-quantum.tsx` — the `/post-quantum` page: what the post-quantum cryptography covers in ezvpn, flextunnel and tunnel-rs, and what stays classical. It describes the current releases without naming versions or keeping a history, and shows the date it was last checked against them (`REVIEWED`); when a release changes the cryptography, update the text and the date together from flexaccess-iroh's `docs/cryptography.md`
- `src/components/` — `code-block.tsx` / `copy-button.tsx` (code with copy-to-clipboard), `install-block.tsx` (install commands and app downloads), `platform-icons.tsx` (the Linux, Apple, Windows and Android logos shown beside a platform's name in the app cards and install blocks, after a guide's title in the guide finder (a command-line guide has a terminal before them), and in place of the book on the card of an app's or a Linux server's guide (a command-line guide's card leads with a terminal and ends with the logos of the systems it runs on); each entry's `os` in `src/data.ts`, and each guide's `cli` and `os` in `src/guides/catalog.ts`, pick them), `quick-start.tsx` (numbered walkthrough), `diagrams.tsx` + `flows.ts` (the hero SVG, the connection page's per-step diagrams, and the per-product flow diagrams and footnotes), `shared-ideas.tsx` (what every tool shares, under the home page's hero), `terminal-demo.tsx` (the terminal recording player), `section-heading.tsx`
- `src/index.css` — design tokens (light and dark, via `prefers-color-scheme`); `src/app.css` — component styles
- `public/og.png` — social-preview image, rendered from `scripts/og/og.html` with `scripts/render-og.sh` (needs a local Chrome; not part of the build)
- `public/demos/` — the terminal recordings on the product pages; see below
- `docs/followups.md` — changes found while checking the site against the product repos that belong in another repo or were left out on purpose; not built or served

## The guides

The user guides for both tools and their apps live here, not in the product repos, which keep only their development docs. A product's landing page (`/ezvpn`, `/flextunnel`) has its guides under it (`/ezvpn/server`, `/flextunnel/ios`, …). The landing page is built as `ezvpn.html`, beside the `ezvpn/` folder of guides: Cloudflare serves it at `/ezvpn` and redirects `/ezvpn/` there.

- `src/guides/catalog.ts` — every guide's slug, title, one-line description, group and where it's used (`cli`, `os`), and each product's groups in order; the guide lists (`/guides`, the home page's finder, the landing pages, the sidebar in each guide), the guide footers and the page titles read it. A group is something a reader sets out to do (run a server, connect a client), not a platform, and a guide is in one group only, so no list repeats it: a guide used on several platforms shows their logos instead. Each product has its own groups; a group's `note` points to a part of a guide listed under another group
- `src/guides/<product>/<slug>.tsx` — one guide each, a `GuideText`: an intro and sections with stable `id`s (the product repos link to them). A subheading inside a section is an `<h3 id="…">` in its body: the contents list it under the section, and the build fails on one without an `id` or on an `id` used twice in a page
- `src/guides/visuals.tsx` — `Steps`, `Ui`, `UiPath`, `Callout`, `Table`, and `Still` for the few screenshots
- `src/guides/mockups.tsx` — the kit the apps' screens are drawn with; each guide with pictures has its own `<slug>-mockups.tsx`
- `src/components/guide.tsx` — the guide layout: title, the product's guides and the sticky "On this page" contents (`use-contents.tsx`: the sections and, under each, its subheadings), the sections, and the product's other guides. From 1280px wide, the guides are a column to the left of the text and the contents a column to its right, and the page, with the site's header and footer, is wider than the rest of the site to fit them; narrower, both share the left sidebar; up to 960px, both fold above the text. A page with no list of guides (`shared-page.tsx`) has its contents to the right whenever they are not folded

A new guide needs its catalog entry (in one of its product's groups), its content file, a route module in `src/routes/` (copy an existing one), and its path in `src/routes.ts` and `site.config.mjs`.

### Guide pictures: mockups, not screenshots

The apps' screens in the guides are drawn in HTML with the kit in `src/guides/mockups.tsx`: window, phone and menu frames, fields, buttons, switches, rows. They follow the site's light and dark themes and are edited along with the text, so they don't go stale the way captures do. Each guide keeps its mockups in a sibling file, such as `src/guides/ezvpn/windows-mockups.tsx`, one component per picture.

A mockup draws what the guide talks about, not a pixel copy. Take its labels, section names, field order and placeholders from the app's current source (the XAML, SwiftUI, Compose or iced views in the sibling repos), and keep the values short and fake: truncated endpoint IDs and keys, private addresses, `example` names, `vX.Y.Z` for a version line. When an app's UI changes, update its mockup the same way.

A real screenshot is used only for the operating system's own UI a reader must recognise, today the two macOS dialogs on the Mac app guide. It is a WebP in `public/images/` (never in a folder named like a route, which holds only that route's pages), cropped to the dialog, and listed in the `STILLS` registry in `src/guides/visuals.tsx` with its pixel size and capture scale. Check a capture for usernames, hostnames and public IPs before committing it, and convert it with `magick shot.png -quality 85 -define webp:method=6 name.webp`.

## The demo recordings

The product pages play [asciicast recordings](https://docs.asciinema.org/manual/asciicast/v2/) from `public/demos/`. Each shows a real session on two Linux hosts in a tmux window with the server on the left and the client on the right.

- `ezvpn.cast` — key generation (the server's identity and authentication keys, the client's key), a five-setting server config, a client connecting by endpoint ID and key fingerprint, a ping through the tunnel, and a disconnect
- `flextunnel.cast` — the same keyed setup as ezvpn's: a flexaccess-keys key pair on the client, an authentication key and a three-line config on the server, the server as a destination in the client's config by endpoint ID and key fingerprint, and a second shell on the client fetching a page served only on the server's loopback through the SOCKS5 port
- `flextunnel-quick.cast` — a `--quick` session, the second demo on the flextunnel page: the client prints its session key's public key ID, the server admits it and prints its endpoint ID and key fingerprint for the client's prompts, and the second shell fetches the same page while the client's live panel runs above it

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

Cloudflare serves `build/client` as Workers static assets, with no Worker script; `wrangler.jsonc`
says how. Workers Builds, connected to this repository in the Cloudflare dashboard, runs
`npm run build` and `npx wrangler deploy` on every push to `main`. Cloudflare serves
`public/404.html` for unknown paths.
`.github/workflows/format.yml` runs `npm run format:check` on every push to `main` and on pull requests.
