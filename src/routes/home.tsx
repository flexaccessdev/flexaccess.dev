import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Gauge,
  KeyRound,
  Layers,
  type LucideIcon,
  Network,
  RadioTower,
  Router,
  Server,
  ShieldCheck,
  Waypoints,
} from "lucide-react";
import type { Route } from "./+types/home";
import {
  GITHUB_ORG_URL,
  allPlatforms,
  comparison,
  products,
  together,
} from "../data";
import { pageMeta } from "../seo";
import { SectionHeading } from "../components/section-heading";
import { DialDiagram } from "../components/diagrams";
import { GuideFinder } from "../components/guide-finder";
import { SharedIdeas } from "../components/shared-ideas";
import { ProductGlyph } from "../components/product-glyph";

/**
 * What both tools get from their shared foundation, beyond the four ideas in
 * the strip under the hero. Each card links to its section of /features.
 */
const commonFeatures: {
  icon: LucideIcon;
  title: string;
  body: string;
  id: string;
}[] = [
  {
    icon: RadioTower,
    title: "The public relays, or your own",
    body: "Nothing to configure with the public iroh relays. With your own, nothing is published to a public service; one is enough, and with two a server fails over in place.",
    id: "relays",
  },
  {
    icon: Server,
    title: "Self-hosted relays",
    body: "Run iroh-relay with its own TLS, or behind a Cloudflare Tunnel with no open port, even on the server's own machine. One relay serves both tools.",
    id: "self-hosted-relays",
  },
  {
    icon: KeyRound,
    title: "A private relay token",
    body: "A shared token keeps a relay to your own servers and clients. It is sent only over TLS or to a relay on the same machine, and checked at startup.",
    id: "relay-token",
  },
  {
    icon: Activity,
    title: "Relay health at a glance",
    body: "The status views of the CLIs and the apps list each relay of your own and whether it is up, next to the path a connection is on.",
    id: "relay-health",
  },
  {
    icon: Network,
    title: "Keep the tunnel off another VPN",
    body: "On Tailscale or a WireGuard network too? Keep the connection off that VPN's direct paths, so the tunnel doesn't run inside it.",
    id: "direct-path-exclusion",
  },
  {
    icon: Router,
    title: "Servers on the local network",
    body: "flextunnel also finds a server on the same LAN over mDNS, with the public relays and with your own.",
    id: "local-network",
  },
  {
    icon: Gauge,
    title: "A transport tuned for tunnels",
    body: "Both run on flexaccessdev's forks of iroh and noq: batched sends, back-pressure on direct paths, and receive windows that grow with the reader.",
    id: "transport-tuning",
  },
];

/** The shared foundation, each part on its own page. */
const foundation: { icon: LucideIcon; title: string; href: string }[] = [
  { icon: Waypoints, title: "How a connection is made", href: "/connection" },
  { icon: RadioTower, title: "Relays", href: "/relays" },
  { icon: Server, title: "Self-host a relay", href: "/relays/self-hosting" },
  { icon: KeyRound, title: "Keys", href: "/keys" },
  { icon: ShieldCheck, title: "Post-quantum scope", href: "/post-quantum" },
];

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title:
      "flexaccess.dev — reach private networks through a server with no open port",
    description:
      "Open-source tunneling and VPN utilities for Linux, macOS, Windows, iOS, and Android. Clients dial the server by a stable cryptographic identity — NAT traversal and relay fallback built in — so the server needs no public IP, no inbound port, and no port forwarding.",
    path: "/",
  });

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="kicker">open source · flexaccessdev</p>
            <h1>Reach private networks through a server with no open port.</h1>
            <p className="lede">
              Two open-source tools you install on their own: ezvpn, a VPN for
              whole subnets, and flextunnel, a rootless tunnel for TCP services.
              Both are built on iroh and share one key format. Clients dial the
              server by a stable cryptographic identity, so it needs no public
              IP, no inbound port, and no port forwarding — NAT traversal, relay
              fallback, and post-quantum encryption and keys are built in.
            </p>
            <div className="hero-availability">
              <span className="hero-availability-label">Available on</span>
              <ul className="chip-row">
                {allPlatforms.map((platform) => (
                  <li key={platform} className="chip chip-quiet">
                    {platform}
                  </li>
                ))}
              </ul>
            </div>
            <div className="hero-actions">
              {products.map((product) => (
                <a
                  key={product.slug}
                  href={`/${product.slug}`}
                  className="button"
                >
                  <ProductGlyph product={product.slug} />
                  {product.name}
                  <ArrowRight aria-hidden="true" />
                </a>
              ))}
              <a href="/guides" className="button button-ghost">
                Guides
                <BookOpen aria-hidden="true" />
              </a>
              <a href={GITHUB_ORG_URL} className="button button-ghost">
                GitHub
                <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="hero-visual">
            <DialDiagram />
          </div>
        </div>
      </section>

      <section className="strip" aria-label="What every tool shares">
        <div className="container">
          <SharedIdeas />
        </div>
      </section>

      <section className="tools" id="layers">
        <div className="container">
          <span id="tools" />
          <SectionHeading
            title="Two tools, one foundation"
            lede="Each installs and runs on its own, and the two run side by side. ezvpn is the network layer: it routes IP packets for whole subnets. flextunnel is the app layer: it proxies TCP connections for the apps you point at it, without root. Both connect over the same iroh transport and authenticate with the same keys."
          />
          <div className="tool-grid">
            {products.map((product) => (
              <article key={product.slug} className="tool-card">
                <span className="repo-kind">{product.layer}</span>
                <div className="tool-head">
                  <img
                    src={`/${product.slug}.svg`}
                    alt=""
                    className="tool-icon"
                  />
                  <div>
                    <h3 className="tool-title">{product.name}</h3>
                    <p className="tool-tagline">{product.tagline}</p>
                  </div>
                </div>
                <ul className="chip-row">
                  {product.chips.map((chip) => (
                    <li key={chip} className="chip">
                      {chip}
                    </li>
                  ))}
                </ul>
                <p className="tool-summary">{product.cardSummary}</p>
                <div className="tool-pick">
                  <span className="tool-pick-label">Works well when</span>
                  <ul className="tool-pick-list">
                    {product.pickWhen.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="tool-links">
                  <a href={`/${product.slug}`} className="button">
                    Learn more
                    <ArrowRight aria-hidden="true" />
                  </a>
                  <a
                    href={`${GITHUB_ORG_URL}/${product.slug}`}
                    className="tool-repo"
                  >
                    GitHub
                    <ArrowUpRight aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="side-heading together-heading">
            <Layers aria-hidden="true" />
            <h3>Use them together</h3>
          </div>
          <ul className="repo-grid">
            {together.map((item) => (
              <li key={item.title} className="repo-card">
                <h3>
                  {item.href ? (
                    <a href={item.href} className="client-name">
                      {item.title}
                      <ArrowRight aria-hidden="true" />
                    </a>
                  ) : (
                    item.title
                  )}
                </h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="common-features" id="features">
        <div className="container">
          <span id="foundation" />
          <span id="keys" />
          <SectionHeading
            title="Common features"
            lede="Both tools are built on one transport crate, flexaccess-iroh, and one key format, so what comes from that foundation works the same in each: the same relays, the same settings, the same keys. ezvpn carries it to whole subnets, flextunnel to the apps you point at it."
          />
          <ul className="repo-grid">
            {commonFeatures.map((item) => (
              <li key={item.id} className="repo-card">
                <a href={`/features#${item.id}`} className="client-name">
                  <item.icon aria-hidden="true" />
                  {item.title}
                  <ArrowRight aria-hidden="true" />
                </a>
                <p>{item.body}</p>
              </li>
            ))}
            <li className="repo-card feature-all">
              <a href="/features" className="client-name">
                <Layers aria-hidden="true" />
                All common features
                <ArrowRight aria-hidden="true" />
              </a>
              <p>
                Each feature once, with what each layer adds and where it is set
                in each tool.
              </p>
            </li>
          </ul>
          <nav className="foundation-links" aria-label="The shared foundation">
            <span className="repo-kind">The shared foundation</span>
            <ul>
              {foundation.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>
                    <item.icon aria-hidden="true" />
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <section className="compare" id="compare">
        <div className="container">
          <SectionHeading
            title="What each layer covers"
            lede="Both reach private services through a server with no open port, and they run together. What each layer adds is how traffic gets there, and what that asks of the device."
          />
          <div className="compare-scroll">
            <div
              className="compare-table"
              role="table"
              aria-label="What ezvpn and flextunnel each cover"
            >
              <div className="compare-row compare-head" role="row">
                <span role="columnheader">
                  <span className="sr-only">What is compared</span>
                </span>
                {products.map((product) => (
                  <span key={product.slug} role="columnheader">
                    <a href={`/${product.slug}`}>
                      <img
                        src={`/${product.slug}.svg`}
                        alt=""
                        className="compare-icon"
                      />
                      {product.name}
                    </a>
                  </span>
                ))}
              </div>
              {comparison.map((row) => (
                <div key={row.label} className="compare-row" role="row">
                  <span className="compare-label" role="rowheader">
                    {row.label}
                  </span>
                  {"both" in row ? (
                    <span role="cell" className="compare-both">
                      {row.both}
                    </span>
                  ) : (
                    <>
                      <span role="cell" data-label="ezvpn">
                        {row.ezvpn}
                      </span>
                      <span role="cell" data-label="flextunnel">
                        {row.flextunnel}
                      </span>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="home-guides" id="guides">
        <div className="container">
          <SectionHeading
            title="Find a guide"
            lede="Step-by-step guides for the command line and every app: set up a server, connect a client, and route your apps through it."
          />
          <GuideFinder />
          <a href="/guides" className="button button-ghost finder-more">
            All guides
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
