import type { ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Download,
  Play,
} from "lucide-react";
import type { ClientApp, Feature, Product } from "../data";
import { OsIcons } from "./platform-icons";
import { GITHUB_ORG_URL, sharedKeys } from "../data";
import { guideInfo, guidePath } from "../guides/catalog";
import { InstallBlock } from "./install-block";
import { QuickStart } from "./quick-start";
import { SectionHeading } from "./section-heading";
import { FlowDiagram, type FlowItem } from "./diagrams";
import { TerminalDemo } from "./terminal-demo";
import { ProductGlyph } from "./product-glyph";

/**
 * The building blocks of the two product pages. Each page composes its own
 * order: the two products are not built alike, so their pages aren't either.
 */

export function Band({
  className,
  id,
  children,
}: {
  className: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <section className={className} id={id}>
      <div className="container">{children}</div>
    </section>
  );
}

export function ProductHero({
  product,
  primaryGuide,
}: {
  product: Product;
  /** The guide the hero's first button opens. */
  primaryGuide: string;
}) {
  const repoUrl = `${GITHUB_ORG_URL}/${product.slug}`;
  return (
    <header className="product-hero">
      <div className="container product-hero-inner">
        <div className="product-hero-copy">
          <p className="kicker">flexaccess.dev / {product.slug}</p>
          <h1 className="product-title">
            <img src={`/${product.slug}.svg`} alt="" className="product-icon" />
            {product.name}
          </h1>
          <p className="lede">{product.tagline}</p>
          <ul className="chip-row">
            {product.chips.map((chip) => (
              <li key={chip} className="chip">
                {chip}
              </li>
            ))}
            {product.platforms.map((platform) => (
              <li key={platform} className="chip chip-quiet">
                {platform}
              </li>
            ))}
          </ul>
          <div className="hero-actions">
            <a href={guidePath(product.slug, primaryGuide)} className="button">
              {guideInfo(product.slug, primaryGuide).title}
              <ArrowRight aria-hidden="true" />
            </a>
            <a href="#install" className="button button-ghost">
              Install
              <Download aria-hidden="true" />
            </a>
            {product.demos.length > 0 ? (
              <a
                href={`#${product.demos[0].id}`}
                className="button button-ghost"
              >
                Watch the demo
                <Play aria-hidden="true" />
              </a>
            ) : null}
            <a href={repoUrl} className="button button-ghost">
              GitHub
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>

        <dl className="facts" aria-label="At a glance">
          {product.facts.map((fact) => (
            <div key={fact.label} className="fact">
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}

export function HowItWorks({
  product,
  flow,
  footnote,
}: {
  product: Product;
  flow: FlowItem[];
  footnote: string;
}) {
  return (
    <>
      <SectionHeading
        title="How it works"
        lede={
          <>
            Encrypted connections by endpoint ID.{" "}
            <a href="/connection">How a connection is made</a>, the same way in
            both tools.
          </>
        }
      />
      <FlowDiagram
        items={flow}
        footnote={footnote}
        label={`How ${product.name} carries traffic from your device to the private network`}
      />
      <div className="product-prose">
        {product.summary.map((paragraph) => (
          <p key={paragraph.slice(0, 32)}>{paragraph}</p>
        ))}
      </div>
    </>
  );
}

export function Demo({ demo }: { demo: Product["demos"][number] }) {
  return (
    <>
      <SectionHeading title={demo.title} lede={demo.lede} />
      <TerminalDemo demo={demo} />
    </>
  );
}

function groupFeatures(features: Feature[]) {
  const groups = new Map<string, Feature[]>();
  for (const feature of features) {
    const list = groups.get(feature.group) ?? [];
    list.push(feature);
    groups.set(feature.group, list);
  }
  return Array.from(groups, ([name, items]) => ({ name, items }));
}

export function Features({ product }: { product: Product }) {
  return (
    <>
      <SectionHeading
        title="Features"
        lede={`What ${product.name} gives you.`}
      />
      <div className="feature-groups">
        {groupFeatures(product.features).map((group) => (
          <div key={group.name} className="feature-group">
            <h3 className="feature-group-title">{group.name}</h3>
            <ul className="feature-list">
              {group.items.map((feature) => (
                <li key={feature.title} className="feature">
                  <h4>{feature.title}</h4>
                  <p>
                    {feature.body}
                    {feature.link ? (
                      <>
                        {" "}
                        <a href={feature.link.href}>
                          {feature.link.label}
                          <ArrowUpRight aria-hidden="true" />
                        </a>
                      </>
                    ) : null}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

/**
 * A product's quick start. Each product page writes its own lede, since the
 * two are set up differently.
 */
export function QuickStartSection({
  product,
  lede,
}: {
  product: Product;
  /** What the steps cover, what each end needs, and which guides go further. */
  lede: ReactNode;
}) {
  return (
    <>
      <SectionHeading title="Quick start" lede={lede} />
      <QuickStart steps={product.quickStart} />
    </>
  );
}

/**
 * One section for getting a product: its apps and the CLI, each with its guide
 * and repo, then the install commands and downloads. Each page orders the two
 * its own way, since the two products are not set up alike.
 */
export function GetIt({
  product,
  lede,
  installFirst = false,
}: {
  product: Product;
  lede: ReactNode;
  /** Commands before the apps, for a product whose server is the CLI. */
  installFirst?: boolean;
}) {
  const apps = (
    <div id="apps" key="apps" className="get-it-part">
      <ClientCards product={product} clients={product.clients} />
    </div>
  );
  const install = (
    <div key="install" className="get-it-part">
      <InstallBlock
        commands={[product.install.linux]}
        downloads={product.install.apps}
      />
      <details className="install-more">
        <summary>The CLI on macOS or Windows</summary>
        <InstallBlock commands={product.install.otherCli} />
      </details>
      <p className="install-note">
        {product.install.note}{" "}
        <a href="/keys">
          Set up {sharedKeys.name}
          <ArrowRight aria-hidden="true" />
        </a>
      </p>
    </div>
  );
  return (
    <>
      <SectionHeading title={`Get ${product.name}`} lede={lede} />
      {installFirst ? [install, apps] : [apps, install]}
    </>
  );
}

/** Platform cards: what each app or the CLI is, how you get it, its guide and its repo. */
export function ClientCards({
  product,
  clients,
}: {
  product: Product;
  clients: ClientApp[];
}) {
  return (
    <ul className="client-grid">
      {clients.map((client) => (
        <li key={client.name} className="client-card">
          <span className="client-platform os-label">
            <OsIcons os={client.os} />
            {client.platform}
          </span>
          <a href={client.repo} className="client-name">
            {client.name}
            <ArrowUpRight aria-hidden="true" />
          </a>
          <p>{client.description}</p>
          {client.distribution ? (
            <span className="client-dist">{client.distribution}</span>
          ) : null}
          {client.guide ? (
            <a
              href={guidePath(product.slug, client.guide)}
              className="client-guide"
            >
              <BookOpen aria-hidden="true" />
              {guideInfo(product.slug, client.guide).title}
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function Fit({ product }: { product: Product }) {
  return (
    <div className="fit-grid">
      <div>
        <SectionHeading title="Works well when" />
        <ul className="good-for">
          {product.pickWhen.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      {product.notes?.length ? (
        <div>
          <SectionHeading title="Keep in mind" />
          <div className="product-notes">
            {product.notes.map((note) => (
              <div key={note.title} className="product-note">
                <h3>{note.title}</h3>
                <p>
                  {note.body}
                  {note.link ? (
                    <>
                      {" "}
                      <a href={note.link.href}>
                        {note.link.label}
                        <ArrowUpRight aria-hidden="true" />
                      </a>
                    </>
                  ) : null}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** What the other product adds beside this one, in this product's words. */
export function WithOther({
  product,
  other,
}: {
  product: Product;
  other: Product;
}) {
  return (
    <>
      <SectionHeading
        title={product.withOther.title}
        lede={product.withOther.lede}
      />
      <ul className="good-for with-other">
        {product.withOther.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <div className="product-cta">
        <a href={`/${other.slug}`} className="button">
          <ProductGlyph product={other.slug} />
          {other.name}, the {other.layer}
          <ArrowRight aria-hidden="true" />
        </a>
        <a
          href={`${GITHUB_ORG_URL}/${product.slug}`}
          className="button button-ghost"
        >
          View {product.name} on GitHub
          <ArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
