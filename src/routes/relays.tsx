import { pageMeta } from "../seo";
import { SharedPage } from "../components/shared-page";
import text from "../guides/relays";

const TITLE = "Relays";

export const meta = () =>
  pageMeta({
    title: `${TITLE} — the public iroh relays or your own, for ezvpn and flextunnel`,
    description:
      "How ezvpn and flextunnel use relays: the public iroh relays by default, or relays of your own with no public infrastructure. One relay is enough, failover with two or more, a private relay token, a relay on the server's own machine, QUIC address discovery, relay health, and the settings in each tool.",
    path: "/relays",
  });

export default function Page() {
  return (
    <SharedPage
      crumbs={[{ href: "/features", label: "features" }]}
      title={TITLE}
      text={text}
    />
  );
}
