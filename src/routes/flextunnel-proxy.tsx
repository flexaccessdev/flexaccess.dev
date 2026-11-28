import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/proxy";

export const meta = () => guideMeta("flextunnel", "proxy");

export default function Page() {
  return <GuidePage product="flextunnel" slug="proxy" text={text} />;
}
