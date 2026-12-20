import { BookOpen, SquareTerminal } from "lucide-react";
import {
  groupedGuides,
  guidePath,
  guidesBySurface,
  isCommandLine,
  products,
  commandLineSystems,
  onCommandLine,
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
              {isCommandLine(surface) ? (
                // A terminal for the command line, and under it the logos of
                // the systems it runs on in place of their names.
                <span className="finder-label">
                  <span className="os-label">
                    <span className="os-icons" aria-hidden="true">
                      <SquareTerminal className="os-icon" />
                    </span>
                    {surface.label}
                  </span>
                  <small>
                    <OsIcons os={surface.os} />
                    <span className="sr-only">{surface.detail}</span>
                  </small>
                </span>
              ) : (
                <span className="finder-label">
                  <span className="os-label">
                    <OsIcons os={surface.os} />
                    {surface.label}
                  </span>
                  {surface.detail ? <small>{surface.detail}</small> : null}
                </span>
              )}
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
      {guides.map((guide) => {
        // A card leads with one mark for where its guide is used, in place of
        // a line of text: a terminal for the command line, the logos of the
        // systems for an app or a Linux server, the book for containers. A
        // command-line card ends with the logos of the systems it runs on,
        // which the terminal does not say.
        const cli = onCommandLine(guide);
        const os = surfacesOs(product, guide.surfaces);
        return (
          <li key={guide.slug}>
            <a href={guidePath(product, guide.slug)} className="guide-card">
              <span className="guide-card-title">
                {cli ? (
                  <SquareTerminal aria-hidden="true" />
                ) : os.length > 0 ? (
                  <OsIcons os={os} />
                ) : (
                  <BookOpen aria-hidden="true" />
                )}
                {guide.title}
              </span>
              <p>{guide.description}</p>
              {cli ? (
                <span className="guide-card-surfaces">
                  <OsIcons os={os} />
                  <span className="sr-only">{commandLineSystems(product)}</span>
                </span>
              ) : null}
            </a>
          </li>
        );
      })}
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
