import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Route } from "./+types/keys";
import { sharedKeys } from "../data";
import { pageMeta } from "../seo";
import { guideInfo, guidePath } from "../guides/catalog";
import type { ProductSlug } from "../guides/types";
import { SectionHeading } from "../components/section-heading";
import { InstallBlock } from "../components/install-block";
import { CodeBlock } from "../components/code-block";
import { Band } from "../components/product-sections";
import { bands } from "../components/bands";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: `Keys — ${sharedKeys.name}, one key format for ezvpn and flextunnel`,
    description:
      "flexaccess-keys generates and inspects the post-quantum ML-DSA-87 keys that ezvpn and flextunnel authenticate with: a private key file per client, one mldsa87-id: public key ID per client in the server's authorized-clients file, and a SHA384: server fingerprint that clients pin.",
    path: "/keys",
  });

/** Where each tool's guides make keys and authorize them, section by section. */
const keyGuides: {
  product: ProductSlug;
  server: { slug: string; id: string }[];
  clients: { slug: string; id: string }[];
}[] = [
  {
    product: "ezvpn",
    server: [
      { slug: "server", id: "server-key" },
      { slug: "server", id: "authorize-clients" },
    ],
    clients: [
      { slug: "cli", id: "before-you-start" },
      { slug: "apple", id: "auth-keys" },
      { slug: "windows", id: "auth-keys" },
      { slug: "android", id: "set-up" },
    ],
  },
  {
    product: "flextunnel",
    server: [
      { slug: "server", id: "server-keys" },
      { slug: "server", id: "authorize-clients" },
    ],
    clients: [
      { slug: "cli", id: "make-keys" },
      { slug: "desktop", id: "keys" },
      { slug: "ios", id: "keys" },
      { slug: "android", id: "setup" },
    ],
  },
];

const SECTION_TITLES: Record<string, string> = {
  "server-key": "Give the server its keys",
  "server-keys": "Give the server its keys",
  "authorize-clients": "Authorize client keys",
};

function GuideLinks({
  product,
  links,
}: {
  product: ProductSlug;
  links: { slug: string; id: string }[];
}) {
  return (
    <ul className="good-for">
      {links.map(({ slug, id }) => (
        <li key={`${slug}#${id}`}>
          <a href={`${guidePath(product, slug)}#${id}`}>
            {guideInfo(product, slug).title}
            {SECTION_TITLES[id] ? `: ${SECTION_TITLES[id]}` : null}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function KeysPage() {
  const band = bands();
  return (
    <article className="product">
      <Band className={band()}>
        <p className="kicker">flexaccess.dev / keys</p>
        <div className="keys-inner">
          <div className="keys-copy">
            <SectionHeading
              as="h1"
              title={`Keys: ${sharedKeys.name}`}
              lede={`${sharedKeys.tagline} ${sharedKeys.body}`}
            />
            <InstallBlock commands={sharedKeys.install} />
            <div className="keys-links">
              <a href="/keys/scripts" className="tool-repo">
                Make keys without installing
                <ArrowRight aria-hidden="true" />
              </a>
              <a href={sharedKeys.repo} className="tool-repo">
                {sharedKeys.name} on GitHub
                <ArrowUpRight aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="keys-example">
            <CodeBlock
              code={sharedKeys.example}
              title="generate · show · authorize"
              noCopy
            />
          </div>
        </div>
      </Band>

      <Band className={band()} id="in-the-guides">
        <SectionHeading
          title="In each tool's guides"
          lede="The server needs keys of its own and a list of the client keys it accepts; each client needs one key. The apps make their own keys, so a phone or a Mac needs no command line."
        />
        <div className="fit-grid">
          {keyGuides.map(({ product, server, clients }) => (
            <div key={product}>
              <h2 className="guides-hub-product">
                <a href={`/${product}`}>
                  <img src={`/${product}.svg`} alt="" />
                  {product}
                </a>
              </h2>
              <h3 className="guide-group-title">The server</h3>
              <GuideLinks product={product} links={server} />
              <h3 className="guide-group-title keys-clients-title">A client</h3>
              <GuideLinks product={product} links={clients} />
            </div>
          ))}
        </div>
      </Band>
    </article>
  );
}
