import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/containers";

export const meta = () => guideMeta("flextunnel", "containers");

export default function Page() {
  return <GuidePage product="flextunnel" slug="containers" text={text} />;
}
