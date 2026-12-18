import { pageMeta } from "../seo";
import { SharedPage } from "../components/shared-page";
import text from "../guides/post-quantum";

const TITLE = "Post-quantum scope";

export const meta = () =>
  pageMeta({
    title: `${TITLE} — ezvpn, flextunnel and tunnel-rs`,
    description:
      "What the post-quantum cryptography covers — ML-KEM-1024 key exchange and ML-DSA-87 authentication on the end-to-end data path, relayed or direct — and what it does not: metadata on iroh relays, Ed25519 endpoint IDs, and mDNS.",
    path: "/post-quantum",
  });

export default function Page() {
  return (
    <SharedPage
      crumbs={[{ href: "/connection", label: "connection" }]}
      title={TITLE}
      text={text}
    />
  );
}
