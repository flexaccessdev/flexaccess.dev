import type { ReactNode } from "react";
import type { GuideText } from "../guides/types";
import { useContents } from "./use-contents";

/** A link in the breadcrumb above a shared page's title. */
export interface Crumb {
  href: string;
  label: string;
}

/**
 * A page that is not one product's guide, such as /features or /relays: the
 * guide layout with the contents only, under a breadcrumb that starts at the
 * home page.
 */
export function SharedPage({
  crumbs,
  here,
  title,
  text,
  after,
}: {
  crumbs: Crumb[];
  /**
   * The page's own segment, shown last and unlinked, for a page directly under
   * the home page, whose breadcrumb would otherwise be the home link alone.
   */
  here?: string;
  title: string;
  text: GuideText;
  /** Shown under the sections, such as links to the related pages. */
  after?: ReactNode;
}) {
  const contents = useContents(text);
  return (
    <article className="guide-page">
      <header className="guide-head">
        <div className="container">
          <p className="kicker guide-crumb">
            <a href="/">flexaccess.dev</a>
            {crumbs.map((crumb) => (
              <span key={crumb.href}>
                <span aria-hidden="true"> / </span>
                <a href={crumb.href}>{crumb.label}</a>
              </span>
            ))}
            {here && (
              <span>
                <span aria-hidden="true"> / </span>
                {here}
              </span>
            )}
          </p>
          <h1 className="guide-title">{title}</h1>
          <div className="lede guide-intro">{text.intro}</div>
        </div>
      </header>

      <div className="container guide guide-solo">
        {/* The contents to the right of the text; folded above it on a narrow screen. */}
        <div className="toc">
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
        </div>
        <div className="guide-body">
          {text.sections.map((section) => (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              {section.body}
            </section>
          ))}
          {after}
        </div>
      </div>
    </article>
  );
}
