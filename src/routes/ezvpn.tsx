import type { Route } from "./+types/ezvpn";
import { ezvpn, flextunnel } from "../data";
import { pageMeta } from "../seo";
import { SectionHeading } from "../components/section-heading";
import { ezvpnFlow } from "../components/flows";
import { GroupedGuideCards } from "../components/guide-finder";
import {
  Band,
  ClientCards,
  Cta,
  Demo,
  Features,
  Fit,
  HowItWorks,
  Install,
  ProductHero,
  QuickStartSection,
} from "../components/product-sections";
import { bands } from "../components/bands";
import { EzvpnHosting } from "../components/ezvpn-hosting";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: `ezvpn — ${ezvpn.tagline}`,
    description: ezvpn.metaDescription,
    path: "/ezvpn/",
  });

/**
 * ezvpn is one gateway at a site and the clients that dial in, so its page is
 * built around those two sides: the guides open with the server's, then each
 * client's, and the apps themselves follow further down.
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

      <Band className={band()}>
        <HowItWorks
          product={ezvpn}
          flow={ezvpnFlow}
          footnote="In split-tunnel mode, the client routes the server's VPN address and any private prefixes you configure."
        />
      </Band>

      {ezvpn.demos.map((demo) => (
        <Band key={demo.id} className={band()} id={demo.id}>
          <Demo demo={demo} />
        </Band>
      ))}

      <Band className={band()} id="apps">
        <SectionHeading
          title="Apps"
          lede="Pick your client. The CLI also runs the server; every client connects to it with its own key."
        />
        <ClientCards product={ezvpn} clients={ezvpn.clients} />
      </Band>

      <Band className={band()} id="quick-start">
        <QuickStartSection
          product={ezvpn}
          lede={
            <>
              Set up a server and client: the CLI flow in brief. You'll need
              ezvpn on both ends and <a href="/#keys">flexaccess-keys</a> on
              each client. The <a href="/ezvpn/server">Set up a server</a> guide
              covers every step in full.
            </>
          }
        />
      </Band>

      <Band className={band()}>
        <Features product={ezvpn} />
      </Band>

      <Band className={band()} id="install">
        <Install product={ezvpn} />
      </Band>

      <Band className={band()}>
        <Fit product={ezvpn} />
      </Band>

      <Band className={band()}>
        <Cta product={ezvpn} other={flextunnel} />
      </Band>
    </article>
  );
}
