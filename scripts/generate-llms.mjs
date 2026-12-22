// Generates build/client/llms.txt (https://llmstxt.org): the site summarized for language
// models, each page linked with its title and description, grouped by tool.
// Run as part of `npm run build` (after `react-router build` and flattening), since it reads
// the titles and descriptions from the prerendered pages.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { SITE_URL, routes } from "../site.config.mjs";

const CLIENT_DIR = fileURLToPath(new URL("../build/client/", import.meta.url));
const ORG = "https://github.com/flexaccessdev";

const SECTIONS = [
  { landing: "/ezvpn", heading: "ezvpn: the VPN and its guides" },
  { landing: "/flextunnel", heading: "flextunnel: the tunnel and its guides" },
];

// A section holds its tool's landing page (`/ezvpn`) and the guides under it (`/ezvpn/server`).
const inSection = (p, { landing }) =>
  p.path === landing || p.path.startsWith(`${landing}/`);

function decode(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

// The prerendered page's title and description; `/` is `index.html`, `/a/b` is `a/b.html`.
async function page(path) {
  const file = path.endsWith("/") ? `${path}index.html` : `${path}.html`;
  const html = await readFile(`${CLIENT_DIR}${file.slice(1)}`, "utf8");
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const description = html.match(
    /<meta name="description" content="([^"]*)"/,
  )?.[1];
  if (!title || !description) {
    throw new Error(`${file} has no title or description`);
  }
  return {
    path,
    url: `${SITE_URL}${path}`,
    title: decode(title),
    description: decode(description),
  };
}

const pages = await Promise.all(routes.map(({ path }) => page(path)));
const home = pages.find((p) => p.path === "/");
const guides = pages.find((p) => p.path === "/guides");
const link = (p) => `- [${p.title}](${p.url}): ${p.description}`;
// Pages of neither product, such as /post-quantum, go under Overview too.
const others = pages.filter(
  (p) =>
    p !== home &&
    p !== guides &&
    !SECTIONS.some((section) => inSection(p, section)),
);

const sections = SECTIONS.map((section) => {
  const links = pages.filter((p) => inSection(p, section)).map(link);
  return `## ${section.heading}\n\n${links.join("\n")}`;
});

const text = `# flexaccess.dev

> ${home.description}

ezvpn, the network layer, and flextunnel, the app layer, are open source under the MIT license; they run side by side. Both share one transport crate built on iroh, with an ML-KEM-1024 (post-quantum) key exchange, and the same ML-DSA-87 keys for mutual authentication: clients pin the server's key fingerprint, and the server lists its authorized clients.

## Overview

${[home, guides, ...others].map(link).join("\n")}

${sections.join("\n\n")}

## Full text

- [llms-full.txt](${SITE_URL}/llms-full.txt): every page of this site, as Markdown in one file.

## Source code

- [flexaccessdev on GitHub](${ORG}): every repository, including the tools' apps.
- [ezvpn](${ORG}/ezvpn): the VPN's source, releases and issues.
- [flextunnel](${ORG}/flextunnel): the tunnel's source, releases and issues.
- [flexaccess-keys](${ORG}/flexaccess-keys): the shared ML-DSA-87 key format and its CLI.
- [flexaccess-iroh](${ORG}/flexaccess-iroh): the shared transport crate and its design notes.
`;

await writeFile(`${CLIENT_DIR}llms.txt`, text);
console.log(
  `Generated llms.txt with ${pages.length} pages -> ${CLIENT_DIR}llms.txt`,
);
