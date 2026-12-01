import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  groupedGuides,
  guideInfo,
  guidePath,
  guidesByProduct,
  productPath,
} from "../guides/catalog";
import type { GuideText, ProductSlug } from "../guides/types";

export function GuidePage({
  product,
  slug,
  text,
}: {
  product: ProductSlug;
  slug: string;
  text: GuideText;
}) {
  const info = guideInfo(product, slug);
  const others = guidesByProduct[product].filter(
    (guide) => guide.slug !== slug,
  );

  // The contents mark the section being read: the last whose heading has passed the top third.
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    const sections = text.sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);
    const onScroll = () => {
      const passed = sections.filter(
        (section) =>
          section.getBoundingClientRect().top < window.innerHeight / 3,
      );
      setCurrent(passed[passed.length - 1]?.id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [text]);

  const contents = (
    <ol>
      {text.sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            aria-current={section.id === current ? "location" : undefined}
          >
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );

  // Every guide of this product, grouped, with this one marked.
  const guideList = groupedGuides(product).map((group) => (
    <div key={group.name} className="guide-nav-group">
      <h3>{group.name}</h3>
      <ul>
        {group.items.map((guide) => (
          <li key={guide.slug}>
            <a
              href={guidePath(product, guide.slug)}
              aria-current={guide.slug === slug ? "page" : undefined}
            >
              {guide.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ));

  return (
    <article className="guide-page">
      <header className="guide-head">
        <div className="container">
          <p className="kicker guide-crumb">
            <a href={productPath(product)}>
              <img
                src={`/${product}.svg`}
                alt=""
                className="guide-crumb-icon"
              />
              {product}
            </a>
            <span aria-hidden="true"> / </span>
            <a href="/guides">guides</a>
          </p>
          <h1 className="guide-title">{info.title}</h1>
          <div className="lede guide-intro">{text.intro}</div>
        </div>
      </header>

      <div className="container guide">
        {/* A sidebar beside the text on a wide screen; above it, folded, on a narrow one. */}
        <div className="toc">
          <nav className="guide-nav" aria-label={`${product} guides`}>
            <h2>{product} guides</h2>
            {guideList}
          </nav>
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
          <details className="toc-folded">
            <summary>All {product} guides</summary>
            <nav className="guide-nav" aria-label={`${product} guides`}>
              {guideList}
            </nav>
          </details>
        </div>
        <div className="guide-body">
          {text.sections.map((section) => (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              {section.body}
            </section>
          ))}

          <nav className="guide-more" aria-label={`More ${product} guides`}>
            <h2>More {product} guides</h2>
            <ul>
              {others.map((guide) => (
                <li key={guide.slug}>
                  <a href={guidePath(product, guide.slug)}>
                    {guide.title}
                    <ArrowRight aria-hidden="true" />
                  </a>
                  <p>{guide.description}</p>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </article>
  );
}
