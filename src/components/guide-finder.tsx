import { BookOpen } from "lucide-react";
import {
  groupedGuides,
  guidePath,
  guidesOn,
  products,
  surfaceLabel,
  surfaces,
  type GuideInfo,
} from "../guides/catalog";
import type { ProductSlug } from "../guides/types";

/**
 * Every guide, found by where you'll use it: one row per surface (the command
 * line and each app), one column per product.
 */
export function GuideFinder() {
  return (
    <div className="finder" role="table" aria-label="Guides by app">
      <div className="finder-row finder-head" role="row">
        <span role="columnheader">Where you use it</span>
        {products.map((product) => (
          <span key={product} role="columnheader">
            <a href={`/${product}/`}>
              <img src={`/${product}.svg`} alt="" className="finder-icon" />
              {product}
            </a>
          </span>
        ))}
      </div>
      {surfaces.map((surface) => (
        <div key={surface.id} className="finder-row" role="row">
          <span className="finder-label" role="rowheader">
            {surface.label}
            {"detail" in surface ? <small>{surface.detail}</small> : null}
          </span>
          {guidesOn(surface.id).map(({ product, guides }) => (
            <div key={product} role="cell" data-label={product}>
              <ul>
                {guides.map((guide) => (
                  <li key={guide.slug}>
                    <a href={guidePath(product, guide.slug)}>{guide.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A grid of guide cards, one per guide, linking to its page. */
export function GuideCards({
  product,
  guides,
}: {
  product: ProductSlug;
  guides: GuideInfo[];
}) {
  return (
    <ul className="guide-cards">
      {guides.map((guide) => (
        <li key={guide.slug}>
          <a href={guidePath(product, guide.slug)} className="guide-card">
            <span className="guide-card-title">
              <BookOpen aria-hidden="true" />
              {guide.title}
            </span>
            <p>{guide.description}</p>
            <span className="guide-card-surfaces">
              {guide.surfaces.map(surfaceLabel).join(" · ")}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** All of a product's guides as cards, under their group headings. */
export function GroupedGuideCards({ product }: { product: ProductSlug }) {
  return (
    <div className="guide-groups">
      {groupedGuides(product).map((group) => (
        <section key={group.name}>
          <h3 className="guide-group-title">{group.name}</h3>
          <GuideCards product={product} guides={group.items} />
        </section>
      ))}
    </div>
  );
}
