import type { Route } from "./+types/flextunnel";
import { ezvpn, flextunnel } from "../data";
import { pageMeta } from "../seo";
import { SectionHeading } from "../components/section-heading";
import { flextunnelFlow, flextunnelFlowFootnote } from "../components/flows";
import { GroupedGuideCards } from "../components/guide-finder";
import {
  Band,
  Demo,
  Features,
  Fit,
  GetIt,
  HowItWorks,
  ProductHero,
  QuickStartSection,
  WithOther,
} from "../components/product-sections";
import { bands } from "../components/bands";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: `flextunnel — ${flextunnel.tagline}`,
    description: flextunnel.metaDescription,
    path: "/flextunnel/",
  });

/**
 * flextunnel runs on whatever you're holding — a terminal, a tray app, a
 * phone — so its page leads with every guide, by where you use it, then the
 * recordings and getting the CLI and the apps. It is the app layer; the page
 * ends with what ezvpn, the network layer, adds beneath it.
 */
export default function FlextunnelPage() {
  const band = bands();
  return (
    <article className="product">
      <ProductHero product={flextunnel} primaryGuide="cli" />

      <Band className={band()} id="guides">
        <SectionHeading
          title="Guides"
          lede="Start on the command line, or go straight to your app. Every client speaks to the same servers with the same keys."
        />
        <GroupedGuideCards product="flextunnel" />
      </Band>

      <Band className={band()} id="how-it-works">
        <HowItWorks
          product={flextunnel}
          flow={flextunnelFlow}
          footnote={flextunnelFlowFootnote}
        />
      </Band>

      {flextunnel.demos.map((demo) => (
        <Band key={demo.id} className={band()} id={demo.id}>
          <Demo demo={demo} />
        </Band>
      ))}

      <Band className={band()} id="install">
        <GetIt
          product={flextunnel}
          installFirst
          lede="A server runs from the command line on Linux, or from the desktop app on macOS and Windows. Every client speaks to the same servers with the same keys."
        />
      </Band>

      <Band className={band()}>
        <Features product={flextunnel} />
      </Band>

      <Band className={band()} id="quick-start">
        <QuickStartSection
          product={flextunnel}
          lede={
            <>
              A server on Linux and a client, both on the command line, in
              brief. Each end needs flextunnel and{" "}
              <a href="/keys">flexaccess-keys</a>; the apps make their own keys.{" "}
              <a href="/flextunnel/server">Set up a server on Linux</a> and{" "}
              <a href="/flextunnel/cli">Get started with the CLI</a> cover every
              step in full.
            </>
          }
        />
      </Band>

      <Band className={band()}>
        <Fit product={flextunnel} />
      </Band>

      <Band className={band()}>
        <WithOther product={flextunnel} other={ezvpn} />
      </Band>
    </article>
  );
}
