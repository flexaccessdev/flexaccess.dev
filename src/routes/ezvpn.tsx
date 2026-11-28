import { Laptop, Server } from "lucide-react";
import type { Route } from "./+types/ezvpn";
import { ezvpn, flextunnel } from "../data";
import { ezvpnGuides } from "../guides/catalog";
import { pageMeta } from "../seo";
import { SectionHeading } from "../components/section-heading";
import { ezvpnFlow } from "../components/flows";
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
import { EzvpnHosting } from "../components/ezvpn-hosting";

export const meta: Route.MetaFunction = () =>
  pageMeta({
    title: `ezvpn — ${ezvpn.tagline}`,
    description: ezvpn.metaDescription,
    path: "/ezvpn/",
  });

const serverGuides = ezvpnGuides.filter((guide) => guide.group === "Run the server");

/**
 * ezvpn is one gateway at a site and the clients that dial in, so its page is
 * built around those two sides: the server guides on one, the client apps and
 * their guides on the other.
 */
export default function EzvpnPage() {
  const band = bands();
  return (
    <article className="product">
      <ProductHero product={ezvpn} primaryGuide="server" />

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

      <Band className={band()} id="guides">
        <SectionHeading
          title="Guides"
          lede="One server at the site, clients wherever you are. Set up the gateway once; then connect from the CLI or the app on each device. Nothing else at the site installs anything."
        />
        <div className="side-heading">
          <Server aria-hidden="true" />
          <h3>At the site</h3>
        </div>
        <GuideCards product={ezvpn} guides={serverGuides} />
        <div className="side-heading">
          <Laptop aria-hidden="true" />
          <h3>On your devices</h3>
        </div>
        <ClientCards product={ezvpn} clients={ezvpn.clients} />
      </Band>

      {ezvpn.demos.map((demo) => (
        <Band key={demo.id} className={band()} id={demo.id}>
          <Demo demo={demo} />
        </Band>
      ))}

      <Band className={band()} id="quick-start">
        <QuickStartSection product={ezvpn} guide="server" />
      </Band>

      <Band className={band()}>
        <Features product={ezvpn} />
      </Band>

      <Band className={band()} id="install">
        <Install product={ezvpn} />
      </Band>

      <Band className={band()}>
        <Fit product={ezvpn} fitTitle="Good for" notesTitle="Keep in mind" />
      </Band>

      <Band className={band()}>
        <Cta product={ezvpn} other={flextunnel} />
      </Band>
    </article>
  );
}
