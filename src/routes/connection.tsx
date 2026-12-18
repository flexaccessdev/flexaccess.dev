import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Route } from "./+types/connection";
import { products, sharedRepos, type Product } from "../data";
import { pageMeta } from "../seo";
import { SectionHeading } from "../components/section-heading";
import {
  DialDiagram,
  StageDiagram,
  type ConnectionStage,
} from "../components/diagrams";
import { Band } from "../components/product-sections";
import { bands } from "../components/bands";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title:
      "How a connection is made — ezvpn and flextunnel, no open port on the server",
    description:
      "The connection under ezvpn and flextunnel, step by step: the server dials out to a relay, a client dials its endpoint ID, hole punching finds a direct path and the relay carries encrypted traffic when there is none, QUIC with TLS 1.3 and ML-KEM-1024 encrypts end to end, and both ends prove ML-DSA-87 keys. Then ezvpn carries IP packets and flextunnel carries TCP connections.",
    path: "/connection",
  });

/**
 * One connection, in order. Sourced from flexaccess-iroh's docs
 * (nat-traversal-and-transport.md, relays-and-address-lookup.md,
 * cryptography.md); keep the two in step, and claim no more than they do.
 */
const steps: {
  stage: ConnectionStage;
  title: string;
  body: ReactNode;
  picture: string;
  more?: { href: string; label: string };
}[] = [
  {
    stage: "server",
    title: "The server dials out",
    body: "A server has an identity key, and its public half is the endpoint ID: the stable name clients dial. When the server starts it opens an outbound connection to a relay and keeps it open. Clients first reach it through that connection, so it runs behind NAT or CGNAT with no public IP, no inbound port, and no port forwarding.",
    picture:
      "The server opens an outbound connection to the relay. No client is involved yet.",
  },
  {
    stage: "dial",
    title: "A client dials the endpoint ID",
    body: "You give each client the server's endpoint ID, and the client asks for the server by it. With the public iroh relays, iroh's address lookup says which relay the server is on. With relays of your own, both ends are configured with the same list. The two ends can now exchange packets through the relay.",
    picture:
      "The client connects out to the relay the server is already connected to.",
  },
  {
    stage: "path",
    title: "They look for a direct path",
    body: "Through the relay, the two ends coordinate hole punching: each tries to open a path to the other through its NAT. When that works, traffic flows directly between them. When it doesn't, which is usual behind symmetric NAT, the relay keeps forwarding. A connection can start relayed and switch to direct later, and both tools log which path it is on.",
    picture:
      "A direct path runs from the device to the server through a gap in each side's NAT. The relay path stays as the fallback.",
  },
  {
    stage: "encrypted",
    title: "Either path is encrypted end to end",
    body: "Every connection is QUIC with TLS 1.3, between the client and the server themselves. The key exchange is ML-KEM-1024, a post-quantum algorithm, and a server accepts no other; traffic is AES-256-GCM. A relay forwards ciphertext and sees connection metadata, never plaintext.",
    picture:
      "The direct path and both legs of the relay path are locked: the encryption runs from the device to the server.",
    more: { href: "/post-quantum", label: "What post-quantum covers" },
  },
  {
    stage: "keys",
    title: "Both ends prove their keys",
    body: "Before any traffic, the server proves its ML-DSA-87 authentication key, and the client checks it against the fingerprint it pinned. Only then does the client prove its own key, which the server checks against the client keys it has authorized. Each proof signs that connection's TLS session, so it is worth nothing on another connection.",
    picture:
      "First the server proves its key to the device, then the device proves its key to the server.",
    more: { href: "/keys", label: "The shared key format" },
  },
];

/** What each tool sends over the connection once both ends are authenticated. */
const carries: Record<Product["slug"], { what: string; body: string }> = {
  ezvpn: {
    what: "IP packets, as QUIC datagrams",
    body: "The client and the server each have a virtual network interface. Packets the system routes into it cross the connection as QUIC datagrams, and the server's OS forwards them to the private subnet. Any app and any protocol works unchanged. The CLI needs root or Administrator to create the interface. The Windows app does not: a service its installer registers creates it, so any user can connect once an administrator has installed the app.",
  },
  flextunnel: {
    what: "TCP connections, as QUIC streams",
    body: "The client runs local SOCKS5 and HTTP proxies and port forwards. Each connection an app makes through them becomes a QUIC stream; the server resolves the hostname and opens the TCP connection from its own network. Neither end needs root, and it isn't a VPN, so it runs beside one.",
  },
};

const relayModes: { title: string; points: string[] }[] = [
  {
    title: "The public iroh relays",
    points: [
      "The default: there is nothing to configure on either end.",
      "The server publishes which relay it is on through iroh's address lookup, and clients find it by endpoint ID.",
      "If the server's relay goes away, it moves to another and clients find it there.",
    ],
  },
  {
    title: "Relays of your own",
    points: [
      "One relay is enough. Set the same relays on the server and on every client; a server on the relay's own machine can reach it at localhost while clients use its HTTPS address.",
      "Nothing is published to, or looked up from, a public service: the deployment contacts no public iroh infrastructure at all.",
      "With two or more relays, a server that loses its relay moves to another in place. With one, there is nothing to fail over to.",
      "A shared token can keep a relay to your own endpoints.",
    ],
  },
];

/**
 * The connection both tools make, one step at a time, then where the two part
 * ways. Each product page's own "How it works" picks up from there.
 */
export default function ConnectionPage() {
  const band = bands();
  return (
    <article className="product">
      <Band className={band()}>
        <p className="kicker">flexaccess.dev / connection</p>
        <div className="hero-inner">
          <SectionHeading
            as="h1"
            title="How a connection is made"
            lede="ezvpn and flextunnel differ in what they carry, not in how they connect. Either client dials its server by a stable cryptographic identity instead of an address, so the server needs no public IP, no inbound port, and no port forwarding. This page follows one connection from the server starting up to the first byte of traffic."
          />
          <div className="hero-visual">
            <DialDiagram />
          </div>
        </div>
      </Band>

      <Band className={band()} id="steps">
        <SectionHeading
          title="Step by step"
          lede="The same five steps in both tools."
        />
        <ol className="conn-steps">
          {steps.map((step, index) => (
            <li key={step.stage} className="conn-step" id={step.stage}>
              <span className="qs-marker" aria-hidden="true">
                {index + 1}
              </span>
              <div className="conn-step-body">
                <h3 className="qs-title">{step.title}</h3>
                <p>{step.body}</p>
                {step.more ? (
                  <a href={step.more.href} className="idea-more">
                    {step.more.label}
                    <ArrowRight aria-hidden="true" />
                  </a>
                ) : null}
              </div>
              <StageDiagram stage={step.stage} label={step.picture} />
            </li>
          ))}
        </ol>
      </Band>

      <Band className={band()} id="layers">
        <SectionHeading
          title="Then each tool carries its own traffic"
          lede="Everything up to here is the same in ezvpn and flextunnel. What they send over the connection is where they differ, and why they run side by side."
        />
        <div className="tool-grid">
          {products.map((product) => (
            <article key={product.slug} className="tool-card" id={product.slug}>
              <span className="repo-kind">{product.layer}</span>
              <div className="tool-head">
                <img
                  src={`/${product.slug}.svg`}
                  alt=""
                  className="tool-icon"
                />
                <div>
                  <h3 className="tool-title">{product.name}</h3>
                  <p className="tool-tagline">{carries[product.slug].what}</p>
                </div>
              </div>
              <p className="tool-summary">{carries[product.slug].body}</p>
              <a
                href={`/${product.slug}#how-it-works`}
                className="idea-more conn-next"
              >
                How {product.name} works
                <ArrowRight aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </Band>

      <Band className={band()} id="relays">
        <SectionHeading
          title="Public relays, or your own"
          lede="A relay coordinates hole punching and carries the encrypted traffic when there is no direct path. Both tools use the public iroh relays unless you name your own."
        />
        <div className="fit-grid">
          {relayModes.map((mode) => (
            <div key={mode.title}>
              <h3 className="guide-group-title">{mode.title}</h3>
              <ul className="good-for">
                {mode.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="conn-relay-guides">
          All of it, with the settings in each tool, is in{" "}
          <a href="/relays">Relays</a>. To run a relay, see{" "}
          <a href="/relays/self-hosting">Self-host a relay</a>.
        </p>
      </Band>

      <Band className={band()} id="source">
        <SectionHeading
          title="Where it lives"
          lede="Hole punching, relays and QUIC are iroh's. What FlexAccess adds to them — relay configuration and failover, the post-quantum TLS setup, the key authentication — is written once, in repos of its own, and both tools depend on it."
        />
        <ul className="repo-grid">
          {sharedRepos.map((repo) => (
            <li key={repo.name} className="repo-card">
              <span className="repo-kind">{repo.kind}</span>
              <a href={repo.repo} className="client-name">
                {repo.name}
                <ArrowUpRight aria-hidden="true" />
              </a>
              <p>{repo.summary}</p>
            </li>
          ))}
        </ul>
      </Band>

      <Band className={band()} id="more">
        <div className="product-cta">
          <a href="/features" className="button">
            Common features
            <ArrowRight aria-hidden="true" />
          </a>
          <a href="/relays" className="button button-ghost">
            Relays
            <ArrowRight aria-hidden="true" />
          </a>
          <a href="/keys" className="button button-ghost">
            Keys
            <ArrowRight aria-hidden="true" />
          </a>
          <a href="/post-quantum" className="button button-ghost">
            Post-quantum scope
            <ArrowRight aria-hidden="true" />
          </a>
          <a href="/guides" className="button button-ghost">
            Guides
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </Band>
    </article>
  );
}
