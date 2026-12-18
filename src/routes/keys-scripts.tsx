import { pageMeta } from "../seo";
import { SharedPage } from "../components/shared-page";
import text from "../guides/key-scripts";

const TITLE = "Make keys without installing";

export const meta = () =>
  pageMeta({
    title: `${TITLE} — scripts and recipes for FlexAccess keys`,
    description:
      "Make the ML-DSA-87 keys ezvpn and flextunnel authenticate with, without installing flexaccess-keys: its standalone Node.js and Python scripts, and recipes that build the same keys with OpenSSL, Node.js or Python alone.",
    path: "/keys/scripts",
  });

export default function Page() {
  return (
    <SharedPage
      crumbs={[{ href: "/keys", label: "keys" }]}
      title={TITLE}
      text={text}
    />
  );
}
