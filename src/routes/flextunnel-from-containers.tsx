import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/from-containers";

export const meta = () => guideMeta("flextunnel", "from-containers");

export default function Page() {
  return <GuidePage product="flextunnel" slug="from-containers" text={text} />;
}
