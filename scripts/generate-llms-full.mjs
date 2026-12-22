// Generates build/client/llms-full.txt: the text of every page as Markdown in one file, for
// language models that want the whole site at once. llms.txt links here.
// Run as part of `npm run build` (after `react-router build` and flattening), since it reads
// the prerendered pages.

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import gfm from "@joplin/turndown-plugin-gfm";
import TurndownService from "turndown";
import { SITE_URL, routes } from "../site.config.mjs";

const CLIENT_DIR = fileURLToPath(new URL("../build/client/", import.meta.url));

// The page being converted, which its relative links and `#section` links resolve against.
let pageUrl = "";

// A drawing is its accessible description.
function drawing(node) {
  if (node.getAttribute("role") !== "img") return "";
  const label =
    node.getAttribute("aria-label") ??
    node.ownerDocument.getElementById(node.getAttribute("aria-labelledby"))
      ?.textContent;
  return label ? `\n\n*Diagram: ${label.trim()}*\n\n` : "";
}

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
  emDelimiter: "*",
  // No rule sees an element without text, which most drawings are.
  blankReplacement: (_, node) => drawing(node) || (node.isBlock ? "\n\n" : ""),
});
turndown.use(gfm.gfm);

// Each page's title is the first-level heading, so its own headings go one level down.
turndown.addRule("heading", {
  filter: ["h1", "h2", "h3", "h4", "h5"],
  replacement: (content, node) =>
    `\n\n${"#".repeat(Number(node.nodeName[1]) + 1)} ${content.replace(/\s+/g, " ").trim()}\n\n`,
});

// Whether only CSS separates this element from the one before it, as in a row of buttons.
const touchesPrevious = (node) =>
  node.previousSibling?.nodeType === 1 &&
  /\S$/.test(node.previousSibling.textContent) &&
  /^\S/.test(node.textContent);

turndown.addRule("link", {
  filter: (node) => node.nodeName === "A" && node.hasAttribute("href"),
  replacement: (content, node) => {
    const text = content.replace(/\s+/g, " ").trim();
    if (!text) return "";
    const url = new URL(node.getAttribute("href"), pageUrl);
    return `${touchesPrevious(node) ? " " : ""}[${text}](${url})`;
  },
});

turndown.addRule("span", {
  filter: (node) => node.nodeName === "SPAN" && touchesPrevious(node),
  replacement: (content) => (content.trim() ? ` · ${content}` : ""),
});

// A picture is its description; one without is decoration or described by its caption.
turndown.addRule("image", {
  filter: "img",
  replacement: (_, node) => {
    const alt = node.getAttribute("alt")?.trim();
    return alt
      ? `![${alt}](${new URL(node.getAttribute("src"), pageUrl)})`
      : "";
  },
});

turndown.addRule("drawing", {
  filter: (node) => node.getAttribute("role") === "img",
  replacement: (_, node) => drawing(node),
});

// Left out: controls, videos, menus, whose links are other pages here, and the drawn app windows,
// whose captions describe them. The last rule added is the first to apply.
const SKIPPED = ["BUTTON", "NAV", "SCRIPT", "STYLE", "TEMPLATE", "VIDEO"];
turndown.addRule("skipped", {
  filter: (node) =>
    SKIPPED.includes(node.nodeName) ||
    // The › in a menu path stays.
    (node.getAttribute("aria-hidden") === "true" &&
      !node.classList.contains("ui-path-sep")) ||
    node.classList.contains("mock") ||
    node.classList.contains("demo-placeholder") ||
    // A folded table of contents.
    (node.nodeName === "DETAILS" && node.querySelector("nav") !== null),
  replacement: () => "",
});

// `/` is `index.html`, `/a/b` is `a/b.html`.
async function page({ path }) {
  const file = path.endsWith("/") ? `${path}index.html` : `${path}.html`;
  const html = await readFile(`${CLIENT_DIR}${file.slice(1)}`, "utf8");
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const main = html.match(/<main\b[^>]*>([\s\S]*)<\/main>/)?.[1];
  if (!title || !main) {
    throw new Error(`${file} has no title or main content`);
  }
  return { url: `${SITE_URL}${path}`, title, main };
}

const pages = await Promise.all(routes.map(page));
const sections = pages.map(({ url, title, main }) => {
  pageUrl = url;
  return `# ${turndown.turndown(title)}\n\nSource: ${url}\n\n${turndown.turndown(main)}`;
});

const text = `The full text of every page of flexaccess.dev, the site of ezvpn and flextunnel. A shorter index is at ${SITE_URL}/llms.txt.

${sections.join("\n\n---\n\n")}
`;

await writeFile(`${CLIENT_DIR}llms-full.txt`, text);
console.log(
  `Generated llms-full.txt with ${pages.length} pages -> ${CLIENT_DIR}llms-full.txt`,
);
