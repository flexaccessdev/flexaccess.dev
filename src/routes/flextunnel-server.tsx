import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/server";

export const meta = () => guideMeta("flextunnel", "server");

export default function Page() {
  return <GuidePage product="flextunnel" slug="server" text={text} />;
}
