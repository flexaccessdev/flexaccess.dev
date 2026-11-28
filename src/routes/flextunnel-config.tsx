import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/config";

export const meta = () => guideMeta("flextunnel", "config");

export default function Page() {
  return <GuidePage product="flextunnel" slug="config" text={text} />;
}
