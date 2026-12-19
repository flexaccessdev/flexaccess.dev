import type { Route } from "./+types/ezvpn";
import { ezvpn, flextunnel } from "../data";
import { pageMeta } from "../seo";
import { SectionHeading } from "../components/section-heading";
import { ezvpnFlow, ezvpnFlowFootnote } from "../components/flows";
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
import { EzvpnHosting } from "../components/ezvpn-hosting";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: `ezvpn — ${ezvpn.tagline}`,
    description: ezvpn.metaDescription,
    path: "/ezvpn",
  });

/**
 * ezvpn is one gateway at a site and the clients that dial in, so its page is
 * built around those two sides: the guides open with the server's, then each
 * client's, and the apps and the CLI follow further down. It is the network
 * layer; the page ends with what flextunnel, the app layer, adds beside it.
 */
export default function EzvpnPage() {
  const band = bands();
  return (
    <article className="product">
      <ProductHero product={ezvpn} primaryGuide="server" />

      <Band className={band()} id="guides">
        <SectionHeading
          title="Guides"
          lede="One server at the site, clients wherever you are. Set up the gateway once; then connect from the CLI or the app on each device. Nothing else at the site installs anything."
        />
        <GroupedGuideCards product="ezvpn" />
      </Band>

      <Band className={band()} id="easy-to-host">
        <EzvpnHosting />
      </Band>

      <Band className={band()} id="how-it-works">
        <HowItWorks
          product={ezvpn}
          flow={ezvpnFlow}
          footnote={ezvpnFlowFootnote}
        />
      </Band>

      {ezvpn.demos.map((demo) => (
        <Band key={demo.id} className={band()} id={demo.id}>
          <Demo demo={demo} />
        </Band>
      ))}

      <Band className={band()} id="install">
        <GetIt
          product={ezvpn}
          lede="The CLI runs the server and a client; the apps are clients for each device. Every client connects to the server with its own key, and the core is the same on all of them: a dual-stack split tunnel, an experimental full tunnel, reconnects, a tunnel that stays on through network changes, and standby on a network its routes overlap."
        />
      </Band>

      <Band className={band()} id="quick-start">
        <QuickStartSection
          product={ezvpn}
          lede={
            <>
              Set up a server and client: the CLI flow in brief. You'll need
              ezvpn and <a href="/keys">flexaccess-keys</a> on both ends. The{" "}
              <a href="/ezvpn/server">Set up a server</a> guide covers every
              step in full.
            </>
          }
        />
      </Band>

      <Band className={band()}>
        <Features product={ezvpn} />
      </Band>

      <Band className={band()}>
        <Fit product={ezvpn} />
      </Band>

      <Band className={band()}>
        <WithOther product={ezvpn} other={flextunnel} />
      </Band>
    </article>
  );
}
