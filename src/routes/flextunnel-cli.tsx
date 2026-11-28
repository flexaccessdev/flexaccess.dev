import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/cli";

export const meta = () => guideMeta("flextunnel", "cli");

export default function Page() {
  return <GuidePage product="flextunnel" slug="cli" text={text} />;
}
