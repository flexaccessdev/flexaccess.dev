import { pageMeta } from "../seo";
import { SharedPage } from "../components/shared-page";
import text from "../guides/features";

const TITLE = "Common features";

export const meta = () =>
  pageMeta({
    title: `${TITLE} — what ezvpn and flextunnel share`,
    description:
      "What ezvpn and flextunnel share from one foundation: no open port on the server, direct paths through NAT, the public iroh relays or your own with failover and a private token, self-hosted relays, relay health, keeping the tunnel off another VPN, post-quantum encryption, mutual key authentication, and a transport tuned for tunnels.",
    path: "/features",
  });

export default function Page() {
  return <SharedPage crumbs={[]} here="features" title={TITLE} text={text} />;
}
