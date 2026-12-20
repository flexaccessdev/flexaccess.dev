import { BookOpen } from "lucide-react";
import {
  groupedGuides,
  guidePath,
  guidesBySurface,
  products,
  surfaceLabel,
  surfacesOs,
  type GuideInfo,
} from "../guides/catalog";
import type { ProductSlug } from "../guides/types";
import { OsIcons } from "./platform-icons";

/**
 * Every guide, found by where you'll use it: a panel per product, each with
 * that product's own rows (the command line, its server, each app), since the
 * two are not built alike.
 */
export function GuideFinder({
  heading: Heading = "h3",
}: {
  /** The level of each panel's heading: one below the heading above the finder. */
  heading?: "h2" | "h3";
}) {
  return (
    <div className="finder-panels">
      {products.map((product) => (
        <section
          key={product}
          className="finder"
          aria-label={`${product} guides`}
        >
          <Heading className="finder-head">
            <a href={`/${product}`}>
              <img src={`/${product}.svg`} alt="" className="finder-icon" />
              {product}
            </a>
          </Heading>
          {guidesBySurface(product).map(({ surface, guides }) => (
            <div key={surface.id} className="finder-row">
              <span className="finder-label">
                <span className="os-label">
                  <OsIcons os={surface.os} />
                  {surface.label}
                </span>
                {surface.detail ? <small>{surface.detail}</small> : null}
              </span>
              <ul>
                {guides.map((guide) => (
                  <li key={guide.slug}>
                    <a href={guidePath(product, guide.slug)}>{guide.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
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
            <span className="guide-card-surfaces os-label">
              <OsIcons os={surfacesOs(product, guide.surfaces)} />
              {guide.surfaces
                .map((id) => surfaceLabel(product, id))
                .join(" · ")}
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
