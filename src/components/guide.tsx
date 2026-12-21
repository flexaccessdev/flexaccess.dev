import { ArrowRight } from "lucide-react";
import {
  groupedGuides,
  guideInfo,
  guidePath,
  guidesByProduct,
  productPath,
} from "../guides/catalog";
import type { GuideText, ProductSlug } from "../guides/types";
import { useContents } from "./use-contents";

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
  const contents = useContents(text);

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
    <article className="guide-page guide-page-product">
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
        {/*
          On a wide screen, the product's guides to the left of the text and
          this page's contents to its right; on a medium one, both in one
          sidebar to the left; on a narrow one, folded above the text.
        */}
        <div className="toc">
          <nav className="guide-nav" aria-label={`${product} guides`}>
            <h2>{product} guides</h2>
            {guideList}
          </nav>
          <nav className="page-nav" aria-label="On this page">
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
