import { pageMeta } from "../seo";
import { SharedPage } from "../components/shared-page";
import text from "../guides/self-hosting";

const TITLE = "Self-host a relay";

export const meta = () =>
  pageMeta({
    title: `${TITLE} — an iroh relay of your own for ezvpn and flextunnel`,
    description:
      "Run an iroh relay for ezvpn and flextunnel: a local relay for testing, a relay with its own post-quantum TLS, or one behind a Cloudflare Tunnel with no open port. Plus a relay access token, the relay's own URLs, and how to check a relay with curl.",
    path: "/relays/self-hosting",
  });

export default function Page() {
  return (
    <SharedPage
      crumbs={[
        { href: "/features", label: "features" },
        { href: "/relays", label: "relays" },
      ]}
      title={TITLE}
      text={text}
    />
  );
}
