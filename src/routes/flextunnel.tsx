import type { Route } from "./+types/flextunnel";
import { ezvpn, flextunnel } from "../data";
import { flextunnelGuides } from "../guides/catalog";
import { pageMeta } from "../seo";
import { SectionHeading } from "../components/section-heading";
import { flextunnelFlow } from "../components/flows";
import {
  Band,
  ClientCards,
  Cta,
  Demo,
  Features,
  Fit,
  GuideCards,
  HowItWorks,
  Install,
  ProductHero,
  QuickStartSection,
} from "../components/product-sections";
import { bands } from "../components/bands";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: `flextunnel — ${flextunnel.tagline}`,
    description: flextunnel.metaDescription,
    path: "/flextunnel/",
  });

const startGuides = flextunnelGuides.filter((guide) => guide.group === "Get started");

/**
 * flextunnel runs on whatever you're holding — a terminal, a tray app, a
 * phone — so its page leads with the recordings and then the choice of
 * client, each with its own guide.
 */
export default function FlextunnelPage() {
  const band = bands();
  return (
    <article className="product">
      <ProductHero product={flextunnel} primaryGuide="cli" />

      <Band className={band()}>
        <HowItWorks
          product={flextunnel}
          flow={flextunnelFlow}
          footnote="Each matching request goes through its destination. Unmatched proxy requests connect directly. Port forwards always use a destination."
        />
      </Band>

      {flextunnel.demos.map((demo) => (
        <Band key={demo.id} className={band()} id={demo.id}>
          <Demo demo={demo} />
        </Band>
      ))}

      <Band className={band()} id="guides">
        <SectionHeading
          kicker="guides"
          title="Start on the command line"
          lede="Set up a server and a client, learn how requests find their destination, and point your apps at the proxy."
        />
        <GuideCards product={flextunnel} guides={startGuides} />
      </Band>

      <Band className={band()} id="apps">
        <SectionHeading
          kicker="apps & repos"
          title="Pick your client"
          lede="Every client speaks to the same servers with the same keys. The CLI also runs the server; so does the desktop app."
        />
        <ClientCards product={flextunnel} clients={flextunnel.clients} />
      </Band>

      <Band className={band()}>
        <Features product={flextunnel} />
      </Band>

      <Band className={band()} id="quick-start">
        <QuickStartSection product={flextunnel} guide="cli" />
      </Band>

      <Band className={band()} id="install">
        <Install product={flextunnel} />
      </Band>

      <Band className={band()}>
        <Fit product={flextunnel} />
      </Band>

      <Band className={band()}>
        <Cta product={flextunnel} other={ezvpn} />
      </Band>
    </article>
  );
}
