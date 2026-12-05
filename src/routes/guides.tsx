import type { Route } from "./+types/guides";
import { products } from "../guides/catalog";
import { pageMeta } from "../seo";
import { SectionHeading } from "../components/section-heading";
import { GroupedGuideCards, GuideFinder } from "../components/guide-finder";
import { Band } from "../components/product-sections";
import { bands } from "../components/bands";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: "Guides — ezvpn and flextunnel",
    description:
      "Every ezvpn and flextunnel guide in one place: the command line, and the macOS, Windows, iOS, and Android apps. Set up a server, connect a client, and route your apps through it.",
    path: "/guides",
  });

/** Every guide of both tools: first by where you use it, then each product's in full. */
export default function GuidesPage() {
  const band = bands();
  return (
    <article className="product guides-hub">
      <Band className={band()}>
        <p className="kicker">flexaccess.dev / guides</p>
        <SectionHeading
          as="h1"
          title="Guides"
          lede="Find the guide for where you'll use it, tool by tool. An ezvpn server runs from the command line; a flextunnel server runs from the command line on Linux, or from the desktop app on macOS and Windows."
        />
        <GuideFinder />
      </Band>

      {products.map((product) => (
        <Band key={product} className={band()} id={product}>
          <h2 className="guides-hub-product">
            <a href={`/${product}/`}>
              <img src={`/${product}.svg`} alt="" />
              {product}
            </a>
          </h2>
          <GroupedGuideCards product={product} />
        </Band>
      ))}
    </article>
  );
}
