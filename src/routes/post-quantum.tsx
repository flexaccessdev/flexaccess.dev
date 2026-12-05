import { useContents } from "../components/use-contents";
import { pageMeta } from "../seo";
import text from "../guides/post-quantum";

const TITLE = "Post-quantum scope";

export const meta = () =>
  pageMeta({
    title: `${TITLE} — ezvpn, flextunnel and tunnel-rs`,
    description:
      "What the post-quantum cryptography covers — ML-KEM-1024 key exchange and ML-DSA-87 authentication on the end-to-end data path, relayed or direct — and what it does not: metadata on iroh relays, Ed25519 endpoint IDs, and mDNS.",
    path: "/post-quantum",
  });

/** Not one product's guide: the guide layout with the contents only. */
export default function Page() {
  const contents = useContents(text);
  return (
    <article className="guide-page">
      <header className="guide-head">
        <div className="container">
          <p className="kicker guide-crumb">
            <a href="/">flexaccess.dev</a>
            <span aria-hidden="true"> / </span>
            <a href="/connection">connection</a>
          </p>
          <h1 className="guide-title">{TITLE}</h1>
          <div className="lede guide-intro">{text.intro}</div>
        </div>
      </header>

      <div className="container guide">
        <div className="toc">
          <nav aria-label="On this page">
            <h2>On this page</h2>
            {contents}
          </nav>
        </div>
        <div className="toc-folded-group">
          <details className="toc-folded">
            <summary>On this page</summary>
            <nav aria-label="On this page">{contents}</nav>
          </details>
        </div>
        <div className="guide-body">
          {text.sections.map((section) => (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              {section.body}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
