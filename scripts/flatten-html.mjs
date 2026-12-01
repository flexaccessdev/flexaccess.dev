// Flattens prerendered `<route>/index.html` files into sibling `<route>.html`
// files so GitHub Pages serves clean URLs WITHOUT a trailing slash.
//
// GitHub Pages serves `about.html` at `/about`, while `about/index.html` makes
// `/about` redirect to `/about/`. We prerender the former shape here to match
// the canonical/og:url/sitemap URLs (no trailing slash).
//
// It also deletes React Router's `__spa-fallback.html`: GitHub Pages falls back to
// `404.html`, so the blank page would only be found by crawlers.
//
// Run as part of `npm run build` (after `react-router build`).

import { readdir, rename, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const CLIENT_DIR = fileURLToPath(new URL("../build/client", import.meta.url));

async function flatten(dir, relative = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const childDir = join(dir, entry.name);
    const childRel = relative ? `${relative}/${entry.name}` : entry.name;

    // Recurse first so nested routes (e.g. /a/b) are handled too.
    await flatten(childDir, childRel);

    const indexFiles = await readdir(childDir);
    // Only flatten directories whose sole purpose is to hold an index.html.
    if (indexFiles.length === 1 && indexFiles[0] === "index.html") {
      await rename(join(childDir, "index.html"), `${childDir}.html`);
      await rm(childDir, { recursive: true });
      console.log(`Flattened ${childRel}/index.html -> ${childRel}.html`);
    }
  }
}

await flatten(CLIENT_DIR);

await rm(join(CLIENT_DIR, "__spa-fallback.html"));
console.log("Removed __spa-fallback.html");
