import type { MetaDescriptor } from "react-router";
import { SITE_URL } from "../site.config.mjs";
import { GITHUB_ORG_URL, products, type Product } from "./data";

export const OG_IMAGE = `${SITE_URL}/og.png`;
const SITE_NAME = "flexaccess.dev";
const MIT = "https://opensource.org/licenses/MIT";

function software(product: Product) {
  return {
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/${product.slug}#software`,
    name: product.name,
    description: product.metaDescription,
    url: `${SITE_URL}/${product.slug}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: product.platforms.filter((p) => p !== "CLI").join(", "),
    license: MIT,
    sameAs: `${GITHUB_ORG_URL}/${product.slug}`,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

// The structured data search engines and AI assistants read: the site, its publisher, the
// page, and the tools it is about. The home and platform pages are about both tools, a product's landing
// page (`/ezvpn`) about its own, and a guide (`/ezvpn/server`) is an article about its tool.
function structuredData(title: string, description: string, path: string) {
  const url = `${SITE_URL}${path}`;
  const product = products.find(
    (p) => path === `/${p.slug}` || path.startsWith(`/${p.slug}/`),
  );
  // The home page and the platform pages (connection, keys) cover both tools.
  const aboutBoth = ["/", "/connection", "/keys"].includes(path);
  const about = product ? [product] : aboutBoth ? products : [];
  const isGuide = !!product && path !== `/${product.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "flexaccessdev",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/flexaccess.svg`,
        sameAs: GITHUB_ORG_URL,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": isGuide ? "TechArticle" : "WebPage",
        "@id": url,
        url,
        ...(isGuide ? { headline: title } : { name: title }),
        description,
        inLanguage: "en",
        image: OG_IMAGE,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: about.map((p) => ({
          "@id": `${SITE_URL}/${p.slug}#software`,
        })),
      },
      ...about.map(software),
    ],
  };
}

// Every page's meta: each route sets its own, and the root sets none.
export function pageMeta({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): MetaDescriptor[] {
  const url = `${SITE_URL}${path}`;
  return [
    { title },
    { name: "description", content: description },
    {
      name: "theme-color",
      content: "#fbfaf8",
      media: "(prefers-color-scheme: light)",
    },
    {
      name: "theme-color",
      content: "#15181d",
      media: "(prefers-color-scheme: dark)",
    },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "en_US" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: OG_IMAGE },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: OG_IMAGE },
    { tagName: "link", rel: "canonical", href: url },
    { "script:ld+json": structuredData(title, description, path) },
  ];
}
