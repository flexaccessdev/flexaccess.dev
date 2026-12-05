import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Layers,
  type LucideIcon,
  KeyRound,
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

/** The shared foundation, each part on its own page. */
const foundation: {
  icon: LucideIcon;
  kind: string;
  title: string;
  body: string;
  href: string;
}[] = [
  {
    icon: Waypoints,
    kind: "transport",
    title: "Connection",
    body: "How a client reaches a server with no open port, step by step: the endpoint ID, relays and hole punching, encryption, and the keys both ends prove. The same in both tools.",
    href: "/connection",
  },
  {
    icon: KeyRound,
    kind: "key format",
    title: "Keys",
    body: "flexaccess-keys: one post-quantum key format for both tools. Install it once to make and inspect keys on the command line.",
    href: "/keys",
  },
  {
    icon: ShieldCheck,
    kind: "security",
    title: "Post-quantum scope",
    body: "What the post-quantum cryptography covers, relayed or direct, and what stays classical.",
    href: "/post-quantum",
  },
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
                  href={`/${product.slug}/`}
                  className="button"
                >
                  <img
                    src={`/${product.slug}.svg`}
                    alt=""
                    className="button-icon"
                  />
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
                  <a href={`/${product.slug}/`} className="button">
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
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="compare" id="compare">
        <div className="container">
          <SectionHeading
            title="What each layer covers"
            lede="Both reach private services through a server with no open port, and they run together. What each layer adds is how traffic gets there, and what that asks of the device."
          />
          <div className="compare-scroll">
            <div className="compare-table" role="table">
              <div className="compare-row compare-head" role="row">
                <span role="columnheader" />
                {products.map((product) => (
                  <a
                    key={product.slug}
                    href={`/${product.slug}/`}
                    role="columnheader"
                  >
                    <img
                      src={`/${product.slug}.svg`}
                      alt=""
                      className="compare-icon"
                    />
                    {product.name}
                  </a>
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

      <section className="shared-repos" id="foundation">
        <div className="container">
          <span id="keys" />
          <SectionHeading
            title="Built on iroh, one key format"
            lede="What the two tools have in common — the transport crate on iroh, the key format and the relays — is kept in its own repos and described on its own pages."
          />
          <ul className="repo-grid">
            {foundation.map((item) => (
              <li key={item.href} className="repo-card">
                <span className="repo-kind">{item.kind}</span>
                <a href={item.href} className="client-name">
                  <item.icon aria-hidden="true" />
                  {item.title}
                  <ArrowRight aria-hidden="true" />
                </a>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
