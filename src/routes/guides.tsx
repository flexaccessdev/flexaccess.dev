import type { Route } from "./+types/guides";
import { products } from "../guides/catalog";
import { pageMeta } from "../seo";
import { SectionHeading } from "../components/section-heading";
import { BookOpen } from "lucide-react";
import { GroupedGuideCards, GuideFinder } from "../components/guide-finder";
import { Band } from "../components/product-sections";
import { bands } from "../components/bands";

/** Pages about the platform both tools share, listed after the tools' own guides. */
const platformPages = [
  {
    href: "/features",
    title: "Common features",
    description:
      "What both tools share — relays, keys, encryption, path control and a tuned transport — with what each layer adds and where each is set.",
  },
  {
    href: "/connection",
    title: "Connection",
    description:
      "How a client reaches a server with no open port, step by step, and what each tool then carries over the connection.",
  },
  {
    href: "/relays",
    title: "Relays",
    description:
      "The public iroh relays or your own: failover, a private relay token, a relay on the server's machine, QUIC address discovery, and the settings in each tool.",
  },
  {
    href: "/relays/self-hosting",
    title: "Self-host a relay",
    description:
      "Run iroh-relay for both tools: locally, with its own post-quantum TLS, or behind a Cloudflare Tunnel with no open port. Plus a relay token and how to check a relay.",
  },
  {
    href: "/keys",
    title: "Keys",
    description:
      "flexaccess-keys: install it, make and inspect keys, and where each tool's guides authorize them.",
  },
  {
    href: "/keys/scripts",
    title: "Make keys without installing",
    description:
      "The standalone Node.js and Python scripts, and recipes that build the same keys with OpenSSL, Node.js or Python alone.",
  },
  {
    href: "/post-quantum",
    title: "Post-quantum scope",
    description:
      "What the post-quantum cryptography covers, relayed or direct, and what stays classical.",
  },
];

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: "Guides — ezvpn and flextunnel",
    description:
      "Every ezvpn and flextunnel guide in one place: the command line, and the macOS, Windows, iOS, and Android apps. Set up a server, connect a client, and route your apps through it.",
    path: "/guides",
  });

/**
 * Every guide of both tools: first by where you use it, then each product's in
 * full, then the pages about the platform they share.
 */
export default function GuidesPage() {
  const band = bands();
  return (
    <article className="product guides-hub">
      <Band className={band()}>
        <p className="kicker">flexaccess.dev / guides</p>
        <SectionHeading
          as="h1"
          title="Guides"
          lede="Find the guide for where you'll use it, tool by tool. An ezvpn server runs from the command line; a flextunnel server runs from the command line on Linux, or from the desktop app on macOS and Windows."
        />
        <GuideFinder heading="h2" />
      </Band>

      {products.map((product) => (
        <Band key={product} className={band()} id={product}>
          <h2 className="guides-hub-product">
            <a href={`/${product}`}>
              <img src={`/${product}.svg`} alt="" />
              {product}
            </a>
          </h2>
          <GroupedGuideCards product={product} />
        </Band>
      ))}

      <Band className={band()} id="platform">
        <h2 className="guides-hub-product">
          <a href="/#foundation">
            <img src="/flexaccess.svg" alt="" />
            platform
          </a>
        </h2>
        <ul className="guide-cards">
          {platformPages.map((page) => (
            <li key={page.href}>
              <a href={page.href} className="guide-card">
                <span className="guide-card-title">
                  <BookOpen aria-hidden="true" />
                  {page.title}
                </span>
                <p>{page.description}</p>
                <span className="guide-card-surfaces">ezvpn · flextunnel</span>
              </a>
            </li>
          ))}
        </ul>
      </Band>
    </article>
  );
}
